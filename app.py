import json
from pathlib import Path
from flask import Flask, abort, jsonify, render_template, request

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

@app.post("/api/assistant")
def assistant_reply():
    payload = request.get_json(silent=True) or {}
    message = str(payload.get("message", "")).strip()[:500]
    if not message:
        return jsonify({"reply": "Digite sua dúvida para eu ajudar."}), 400

    normalized = message.casefold()
    products = load_products()
    if any(word in normalized for word in ["olá", "ola", "oi", "bom dia", "boa tarde", "boa noite"]):
        return jsonify({"reply": "Olá! Sou o assistente virtual da DigitalQuintino. Posso ajudar você a encontrar um e-book, conhecer a coleção ou entender como comprar. O que procura?"})

    if any(word in normalized for word in ["preço", "preco", "valor", "custa", "quanto"]):
        return jsonify({"reply": "Os preços e condições podem variar conforme o e-book. Abra a página do título desejado e confira as informações no botão de compra."})

    if any(word in normalized for word in ["compr", "pagamento", "pix", "cartão", "cartao", "checkout"]):
        return jsonify({"reply": "Para comprar, escolha um e-book e toque em “Comprar agora”. Você será direcionado ao checkout oficial do vendedor, onde poderá conferir os meios de pagamento disponíveis."})

    if any(word in normalized for word in ["acesso", "receber", "baixar", "download", "entrega"]):
        return jsonify({"reply": "Os e-books são digitais. Após concluir a compra, siga as instruções enviadas pela plataforma de pagamento para acessar seu material. Se tiver dificuldade, consulte o suporte indicado no comprovante da compra."})

    terms = [term for term in normalized.replace("?", " ").replace(",", " ").split() if len(term) > 2]
    scored = []
    for product in products:
        haystack = " ".join([product.get("title", ""), product.get("category", ""), product.get("description", ""), product.get("author", "")]).casefold()
        score = sum(1 for term in terms if term in haystack)
        if score:
            scored.append((score, product))
    scored.sort(key=lambda item: item[0], reverse=True)
    matches = [p for _, p in scored[:3]]
    if matches:
        return jsonify({
            "reply": "Encontrei estas opções que podem combinar com sua busca:",
            "products": [{"title": p.get("title"), "url": f"/livro/{p.get('id')}"} for p in matches]
        })

    return jsonify({"reply": "Posso ajudar com a busca de e-books, informações gerais de compra e acesso digital. Conte um pouco mais sobre o tema ou o título que procura."})

@app.get("/health")
def health():
    return {"status": "ok", "catalog": len(load_products())}

@app.errorhandler(404)
def not_found(_error):
    return render_template("404.html"), 404

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
