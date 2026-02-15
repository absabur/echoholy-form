"use client";

import { useState } from "react";
import Link from "next/link";

export default function FormPage() {
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    address: "",
    quantity: 60,
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Pricing Logic: 13tk if < 100, 12tk if >= 100
  const calculatePrice = (qty) => {
    const pricePerKg = qty >= 100 ? 12 : 13;
    return qty * pricePerKg;
  };

  const totalPrice = calculatePrice(formData.quantity);

  // Quantity Handler
  const adjustQuantity = (amount) => {
    setFormData((prev) => {
      const newQty = prev.quantity + amount;
      return { ...prev, quantity: newQty < 60 ? 60 : newQty };
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await fetch("/api/form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, totalPrice }),
      });

      const data = await response.json();
      if (data.success) {
        setMessage({
          type: "success",
          text: "অর্ডারটি সফলভাবে গ্রহণ করা হয়েছে!",
        });
        setFormData({ name: "", mobile: "", address: "", quantity: 60 });
      } else {
        setMessage({ type: "error", text: data.message || "ব্যর্থ হয়েছে" });
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: "নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-lg flex items-center justify-center p-2 sm:p-4">
      <div className="w-full border-2 border-gray-100 rounded-xl p-5 shadow-sm bg-white">
        {/* Header - Compact for iframe */}
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-xl font-black text-black uppercase tracking-tight">
            অর্ডার করুন
          </h1>
        </div>

        {message.text && (
          <div
            className={`mb-4 p-3 rounded text-sm font-bold ${message.type === "success" ? "bg-green-100 text-green-800 border border-green-200" : "bg-red-50 text-red-600 border border-red-200"}`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name Field */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1">
              আপনার নাম লিখুন:
            </label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-green-400 outline-none transition-all font-medium text-black"
              placeholder="নাম"
            />
          </div>

          {/* Mobile Field */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1">
              আপনার মোবাইল নাম্বার লিখুন:
            </label>
            <input
              type="tel"
              name="mobile"
              required
              value={formData.mobile}
              onChange={handleChange}
              className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-green-400 outline-none transition-all font-medium text-black"
              placeholder="০১৮XXXXXXXX"
            />
          </div>

          {/* Address Field */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1">
              আপনার সম্পূর্ণ ঠিকানা লিখুন:
            </label>
            <textarea
              name="address"
              required
              value={formData.address}
              onChange={handleChange}
              rows="2"
              className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-green-400 outline-none transition-all font-medium text-black"
              placeholder="ঠিকানা..."
            />
          </div>

          {/* Quantity Controller */}
          <div className="">
            <div>
              <label className="block text-sm font-bold text-gray-800 text-center">
                পরিমাণ নির্ধারণ করুন (মিনিমাম ৬০ কেজি):
              </label>
              {/* Main Quantity Display */}

              <div className="flex items-center justify-center bg-gray-100 rounded-lg p-3 mb-3 border-2 border-black/5">
                <div className="flex flex-col">
                  <span className="text-black text-xs">পরিমাণ কমান</span>
                  <button
                    type="button"
                    onClick={() => adjustQuantity(-20)}
                    className="bg-gray-200 border border-black/10 cursor-pointer text-black py-2 px-5 rounded-md font-bold text-sm hover:bg-gray-300 active:scale-95 transition-all"
                  >
                    -{20}
                  </button>
                </div>
                <div className="flex flex-col items-center mx-3">
                  <span className="text-3xl font-black text-black">
                    {formData.quantity}
                  </span>
                  <span className="text-lg font-bold text-gray-500">
                    কেজি
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-black text-xs">পরিমাণ বাড়ান</span>
                  <button
                    type="button"
                    onClick={() => adjustQuantity(20)}
                    className="bg-black cursor-pointer text-white py-2 px-5 rounded-md font-bold text-sm hover:bg-gray-800 active:scale-95 transition-all"
                  >
                    +{20}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Price Summary */}
          <div className="bg-black text-white p-4 rounded-xl flex justify-between items-center">
            <div>
              <p className="text-[10px] text-gray-400 uppercase font-bold">
                মোট প্রদেয় টাকা
              </p>
              <p className="text-2xl font-black text-green-400 leading-none">
                {totalPrice} ৳
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-gray-400 uppercase font-bold">
                রেট
              </p>
              <p className="text-sm font-bold">
                {formData.quantity >= 100 ? "১২" : "১৩"} টাকা/কেজি
              </p>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer bg-green-400 border border-black/20 text-black py-4 rounded-xl hover:shadow-lg active:scale-[0.98] transition-all font-black text-lg hover:bg-green-500 shadow-black/10 disabled:opacity-50"
          >
            {submitting ? "প্রসেসিং..." : "অর্ডার কনফার্ম করুন"}
          </button>
        </form>
      </div>
    </div>
  );
}
