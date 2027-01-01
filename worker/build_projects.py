"""Bundle only public case-study copy for Meme, before Wrangler builds the worker."""
import json
from html.parser import HTMLParser
from pathlib import Path

WORKER = Path(__file__).resolve().parent
PROJECTS = {
    "beecue": ("Bee Cue", "project-five.html"),
    "pets": ("From the Pet's Perspective", "project-pets.html"),
    "coralline": ("Coralline", "project-sanitation.html"),
    "clean": ("He Said It's Clean", "project-four.html"),
}
DETAIL_ANCHORS = {"outcome-arrival", "outcome-waiting", "outcome-surgery", "outcome-ward",
                  "coralline-inside", "coralline-display", "coralline-home"}


class CaseStudy(HTMLParser):
    def __init__(self):
        super().__init__()
        self.active = False
        self.skip = None
        self.parts = []
        self.anchors = []

    def handle_starttag(self, tag, attrs):
        if self.skip:
            return
        attributes = dict(attrs)
        if tag == "main":
            self.active = True
        if "street--end" in attributes.get("class", "").split():
            self.active = False
        if not self.active:
            return
        if tag in {"script", "style", "svg", "nav", "template", "noscript"}:
            self.skip = tag
        elif attributes.get("id") and (tag == "section" or attributes["id"] in DETAIL_ANCHORS):
            anchor = attributes["id"]
            self.parts.append("\n#" + anchor + "\n")
            if anchor != "top":
                self.anchors.append(anchor)
        elif tag == "img" and attributes.get("alt"):
            self.parts.append("\nImage: " + attributes["alt"] + "\n")
        elif tag == "br":
            self.parts.append(" ")

    def handle_endtag(self, tag):
        if self.skip:
            if tag == self.skip:
                self.skip = None
            return
        if tag == "main":
            self.active = False
        if self.active and tag in {"p", "div", "li", "h1", "h2", "h3", "h4", "figcaption", "tr", "dt", "dd"}:
            self.parts.append("\n")

    def handle_data(self, data):
        if self.active and not self.skip:
            self.parts.append(" " + data + " ")


def extract(filename):
    parser = CaseStudy()
    parser.feed((WORKER.parent / filename).read_text(encoding="utf-8"))
    parser.close()
    lines = "".join(parser.parts).splitlines()
    copy = "\n".join(" ".join(line.split()) for line in lines if line.strip())
    if "#overview" not in copy or "#research" not in copy:
        raise ValueError(f"Missing case study sections in {filename}")
    return copy, parser.anchors


if __name__ == "__main__":
    pages = []
    links = []
    for project, (title, file) in PROJECTS.items():
        copy, anchors = extract(file)
        pages.append(f"Project: {title}\n{copy}")
        links.extend(f"{project}#{anchor}" for anchor in anchors)
    content = json.dumps("\n\n".join(pages), ensure_ascii=False)
    output = WORKER / "src" / "projects.generated.js"
    output.write_text(f"export default {content};\nexport const SECTION_LINKS = {json.dumps(links)};\n", encoding="utf-8")
