import json
from pathlib import Path
from flask import Flask, abort, render_template, request

ROOT = Path(__file__).resolve().parent
CATALOG_FILE = ROOT / "catalog.json"

app = Flask(__name__, static_folder="client/public", static_url_path="/static")
app.config["JSON_AS_ASCII"] = False

def load_products():
    with CATALOG_FILE.open(encoding="utf-8") as file:
        return json.load(file)

@app.get("/")
@app.get("/vitrine")
def storefront():
    products = load_products()
    query = request.args.get("q", "").strip().casefold()
    if query:
        products = [p for p in products if query in " ".join([
            p.get("title", ""), p.get("category", ""), p.get("description", ""),
            p.get("author", "")
        ]).casefold()]
    return render_template("index.html", products=products, query=query, total=len(load_products()))

@app.get("/livro/<int:product_id>")
def book_detail(product_id):
    product = next((p for p in load_products() if p.get("id") == product_id), None)
    if product is None:
        abort(404)
    return render_template("book.html", product=product)

@app.get("/health")
def health():
    return {"status": "ok", "catalog": len(load_products())}

@app.errorhandler(404)
def not_found(_error):
    return render_template("404.html"), 404

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
