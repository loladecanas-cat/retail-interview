from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, List, Any
from datetime import datetime, timezone
import uuid
import copy

app = FastAPI(title="RetailCo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SEED_PRODUCTS = [
    {"id": "p1",  "name": "Wireless Headphones", "category": "Electronics",   "price": 299, "stock": 50,  "description": "Premium noise-cancelling over-ear headphones with 30hr battery life."},
    {"id": "p2",  "name": "Smart Watch",          "category": "Electronics",   "price": 499, "stock": 30,  "description": "Health tracking, GPS, and smart notifications in a sleek design."},
    {"id": "p3",  "name": "Bluetooth Speaker",    "category": "Electronics",   "price": 149, "stock": 100, "description": "Portable waterproof speaker with 360 surround sound."},
    {"id": "p4",  "name": "USB-C Hub",            "category": "Electronics",   "price": 79,  "stock": 200, "description": "7-in-1 hub with HDMI, USB-A x3, SD card, 100W pass-through."},
    {"id": "p5",  "name": "Premium Hoodie",       "category": "Clothing",      "price": 89,  "stock": 75,  "description": "Heavyweight cotton fleece hoodie in a relaxed unisex fit."},
    {"id": "p6",  "name": "Running Shoes",        "category": "Clothing",      "price": 159, "stock": 60,  "description": "Lightweight responsive trainers engineered for road running."},
    {"id": "p7",  "name": "Coffee Maker",         "category": "Home & Garden", "price": 199, "stock": 40,  "description": "12-cup programmable drip coffee maker with thermal carafe."},
    {"id": "p8",  "name": "Air Purifier",         "category": "Home & Garden", "price": 249, "stock": 25,  "description": "HEPA H13 removes 99.97% of particles including allergens and smoke."},
    {"id": "p9",  "name": "Yoga Mat",             "category": "Sports",        "price": 59,  "stock": 150, "description": "Non-slip 6mm mat with alignment lines and carry strap."},
    {"id": "p10", "name": "Water Bottle",         "category": "Sports",        "price": 39,  "stock": 300, "description": "Insulated 1L stainless steel keeps drinks cold 24h, hot 12h."},
]

ORDER_STATUSES = ["pending", "processing", "dispatched", "delivered"]

# In-memory store
products: Dict[str, dict] = {}
users: Dict[str, dict] = {}
users_by_email: Dict[str, str] = {}
carts: Dict[str, dict] = {}
orders: Dict[str, dict] = {}
order_counter = 0


def init_store():
    global products, users, users_by_email, carts, orders, order_counter
    products = {p["id"]: copy.deepcopy(p) for p in SEED_PRODUCTS}
    users = {}
    users_by_email = {}
    carts = {}
    orders = {}
    order_counter = 0


init_store()


def get_cart(user_id: str) -> dict:
    if user_id not in carts:
        carts[user_id] = {"user_id": user_id, "items": []}
    return carts[user_id]


def compute_cart_total(cart: dict) -> float:
    total = 0.0
    for item in cart["items"]:
        product = products.get(item["product_id"])
        if product:
            total += product["price"] * item["qty"]
    return total


def enrich_cart(cart: dict) -> dict:
    enriched_items = []
    for item in cart["items"]:
        product = products.get(item["product_id"])
        if product:
            enriched_items.append({
                "product_id": item["product_id"],
                "qty": item["qty"],
                "name": product["name"],
                "price": product["price"],
                "subtotal": product["price"] * item["qty"],
            })
    return {
        "user_id": cart["user_id"],
        "items": enriched_items,
        "total": sum(i["subtotal"] for i in enriched_items),
    }


# --- Models ---

class CreateUserBody(BaseModel):
    email: str


class AddCartItemBody(BaseModel):
    product_id: str
    qty: int = 1


class UpdateCartItemBody(BaseModel):
    qty: int


class PaymentInfo(BaseModel):
    card_name: str
    card_number: str
    card_expiry: str
    card_cvv: str


class CreateOrderBody(BaseModel):
    user_id: str
    payment: PaymentInfo


# --- Routes ---

@app.post("/api/reset", status_code=204)
def reset():
    init_store()


@app.post("/api/users")
def create_user(body: CreateUserBody):
    email = body.email.strip().lower()
    if not email:
        raise HTTPException(status_code=422, detail="Email is required")
    if email in users_by_email:
        user_id = users_by_email[email]
        return users[user_id]
    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "email": email,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    users[user_id] = user
    users_by_email[email] = user_id
    return user


@app.get("/api/products")
def list_products(category: Optional[str] = Query(None), search: Optional[str] = Query(None)):
    result = list(products.values())
    if category:
        result = [p for p in result if p["category"].lower() == category.lower()]
    if search:
        q = search.lower()
        result = [p for p in result if q in p["name"].lower() or q in p["description"].lower()]
    return result


@app.get("/api/products/{product_id}")
def get_product(product_id: str):
    product = products.get(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@app.get("/api/cart")
def get_cart_endpoint(user_id: str = Query(...)):
    if user_id not in users:
        raise HTTPException(status_code=404, detail="User not found")
    cart = get_cart(user_id)
    return enrich_cart(cart)


@app.post("/api/cart/items")
def add_cart_item(body: AddCartItemBody, user_id: str = Query(...)):
    if user_id not in users:
        raise HTTPException(status_code=404, detail="User not found")
    product = products.get(body.product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if body.qty < 1:
        raise HTTPException(status_code=422, detail="Quantity must be at least 1")
    cart = get_cart(user_id)
    for item in cart["items"]:
        if item["product_id"] == body.product_id:
            item["qty"] += body.qty
            return enrich_cart(cart)
    cart["items"].append({"product_id": body.product_id, "qty": body.qty})
    return enrich_cart(cart)


@app.put("/api/cart/items/{product_id}")
def update_cart_item(product_id: str, body: UpdateCartItemBody, user_id: str = Query(...)):
    if user_id not in users:
        raise HTTPException(status_code=404, detail="User not found")
    cart = get_cart(user_id)
    for item in cart["items"]:
        if item["product_id"] == product_id:
            if body.qty < 1:
                cart["items"].remove(item)
            else:
                item["qty"] = body.qty
            return enrich_cart(cart)
    raise HTTPException(status_code=404, detail="Item not in cart")


@app.delete("/api/cart/items/{product_id}", status_code=200)
def remove_cart_item(product_id: str, user_id: str = Query(...)):
    if user_id not in users:
        raise HTTPException(status_code=404, detail="User not found")
    cart = get_cart(user_id)
    original_len = len(cart["items"])
    cart["items"] = [i for i in cart["items"] if i["product_id"] != product_id]
    if len(cart["items"]) == original_len:
        raise HTTPException(status_code=404, detail="Item not in cart")
    return enrich_cart(cart)


@app.delete("/api/cart", status_code=200)
def clear_cart(user_id: str = Query(...)):
    if user_id not in users:
        raise HTTPException(status_code=404, detail="User not found")
    cart = get_cart(user_id)
    cart["items"] = []
    return enrich_cart(cart)


@app.post("/api/orders", status_code=201)
def create_order(body: CreateOrderBody):
    global order_counter
    if body.user_id not in users:
        raise HTTPException(status_code=404, detail="User not found")

    # Validate payment
    card_number = body.payment.card_number.replace(" ", "").replace("-", "")
    if not card_number.endswith("6767"):
        raise HTTPException(status_code=402, detail="Payment declined")

    # Validate card fields
    if not body.payment.card_name.strip():
        raise HTTPException(status_code=422, detail="Card name is required")
    if len(card_number) < 8:
        raise HTTPException(status_code=422, detail="Card number is too short")
    if not body.payment.card_expiry.strip():
        raise HTTPException(status_code=422, detail="Card expiry is required")
    if not body.payment.card_cvv.strip():
        raise HTTPException(status_code=422, detail="Card CVV is required")

    cart = get_cart(body.user_id)
    if not cart["items"]:
        raise HTTPException(status_code=422, detail="Cart is empty")

    # Check stock and compute total
    order_items = []
    total = 0.0
    for item in cart["items"]:
        product = products.get(item["product_id"])
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item['product_id']} not found")
        if product["stock"] < item["qty"]:
            raise HTTPException(status_code=409, detail=f"Insufficient stock for {product['name']}")
        subtotal = product["price"] * item["qty"]
        total += subtotal
        order_items.append({
            "product_id": item["product_id"],
            "name": product["name"],
            "price": product["price"],
            "qty": item["qty"],
            "subtotal": subtotal,
        })

    # Deplete stock
    for item in cart["items"]:
        products[item["product_id"]]["stock"] -= item["qty"]

    # Create order
    order_counter += 1
    order_id = f"ORD-{order_counter:04d}"
    order = {
        "id": order_id,
        "user_id": body.user_id,
        "items": order_items,
        "total": total,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    orders[order_id] = order

    # Clear cart
    cart["items"] = []

    return order


@app.get("/api/orders")
def list_orders(user_id: str = Query(...)):
    if user_id not in users:
        raise HTTPException(status_code=404, detail="User not found")
    user_orders = [o for o in orders.values() if o["user_id"] == user_id]
    user_orders.sort(key=lambda o: o["created_at"], reverse=True)
    return user_orders


@app.get("/api/orders/{order_id}")
def get_order(order_id: str):
    order = orders.get(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


@app.post("/api/orders/{order_id}/advance")
def advance_order(order_id: str):
    order = orders.get(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    current_index = ORDER_STATUSES.index(order["status"])
    if current_index < len(ORDER_STATUSES) - 1:
        order["status"] = ORDER_STATUSES[current_index + 1]
    return order
