from fastapi import FastAPI
from pydantic import BaseModel
from database import reviews_collection
from bson import ObjectId

app = FastAPI()

# --- PERBAIKAN 1: Sesuaikan Model dengan Flutter ---
# Flutter kirim: product_id, user_name, rating, comment
class ReviewModel(BaseModel):
    product_id: int
    user_name: str  # Tambahkan ini (sebelumnya tidak ada)
    rating: int
    comment: str    # Ubah dari 'review_text' jadi 'comment'

# --- PERBAIKAN 2: Ubah Route jadi '/reviews' (Pakai 's') ---
@app.post("/reviews") 
def create_review(review: ReviewModel):
    
    # Konversi model ke dictionary
    data = review.dict()
    
    # Simpan ke database MongoDB
    result = reviews_collection.insert_one(data)
    
    # Ubah ObjectId jadi string agar tidak error saat return JSON
    data["_id"] = str(result.inserted_id)

    return {
        "success": True,
        "message": "Review created successfully",
        "data": data
    }

# GET Semua Reviews (Opsional)
@app.get("/reviews")
def get_reviews():
    # Ambil semua data, hilangkan _id agar tidak error serialize
    reviews = list(reviews_collection.find({}, {"_id": 0}))
    return {
        "success": True,
        "data": reviews
    }

# GET Reviews berdasarkan Product ID
# Ini yang dipanggil Flutter saat buka halaman detail
@app.get("/reviews/{product_id}")
def get_reviews_by_product(product_id: int):
    # Cari review yang product_id nya cocok
    reviews = list(reviews_collection.find({"product_id": product_id}, {"_id": 0}))
    
    return {
        "success": True,
        "data": reviews # Flutter akan membaca key 'data' ini
    }