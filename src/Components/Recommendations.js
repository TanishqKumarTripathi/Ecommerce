import React from "react";
import ProductCard from "./ProductCard";

function Recommendations({ products, title = "Recommended for You" }) {
  // Get random 4 products for recommendations
  const getRandomProducts = (products, count = 4) => {
    const shuffled = [...products].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  };

  const recommendedProducts = getRandomProducts(products);

  if (products.length === 0) return null;

  return (
    <div style={{
      backgroundColor: "#f8f9fa",
      padding: "30px 20px",
      margin: "20px 0",
      borderRadius: "12px"
    }}>
      <h3 style={{
        textAlign: "center",
        color: "#333",
        marginBottom: "25px",
        fontSize: "24px",
        fontWeight: "600"
      }}>
        ✨ {title}
      </h3>
      
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "20px"
      }}>
        {recommendedProducts.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

export default Recommendations;