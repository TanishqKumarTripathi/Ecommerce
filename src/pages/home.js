import React, { useEffect, useState } from "react";
import Search from "../Components/Search";
import ProductCard from "../Components/ProductCard";
import Recommendations from "../Components/Recommendations";
import { useTheme } from "../contexts/ThemeContext";
import styles from "../styles/pages/Home.module.css";

function Home() {
  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const { colors } = useTheme();
  const [error, setError] = useState(false);

  const fetchproduct = () => {
    fetch("http://localhost:9090/product")
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => {
        setData(data);
        setError(false);
      })
      .catch(() => {
        setError(true);
      });
  };

  useEffect(() => {
    fetchproduct();
  }, []);

  useEffect(() => {
    if (!error) return;

    const interval = setInterval(() => {
      fetchproduct();
    }, 5000);

    return () => clearInterval(interval);
  }, [error]);

  const categories = [...new Set(data.map(item => item.category))];
 
  const filteredProducts = data
    .filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()))
    .filter(p => categoryFilter ? p.category === categoryFilter : true);

  return (
    <div 
      className={styles.container}
      style={{ backgroundColor: colors.background }}
    >
      <div className={styles.hero}>
        <h1 className={styles.heroTitle}>Welcome to ShopEasy</h1>
        <p className={styles.heroSubtitle}>Discover amazing products at great prices</p>
      </div>

      <div className={styles.content}>
        <div 
          className={styles.searchSection}
          style={{ backgroundColor: colors.cardBg }}
        >
          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
          <div>
            <select 
              className={styles.categorySelect}
              onChange={(e) => setCategoryFilter(e.target.value)}
              style={{
                borderColor: colors.border,
                backgroundColor: colors.cardBg,
                color: colors.text
              }}
            >
              <option value="">All Categories</option>
              {categories.map((cat, i) => <option key={i} value={cat}>{cat}</option>)}
            </select>
          </div>
        </div>

        {error && (
          <div className={styles.errorMessage}>
            Server is unavailable. Retrying...
          </div>
        )}

        <div 
          className={styles.productsSection}
          style={{ backgroundColor: colors.cardBg }}
        >
          <h2 
            className={styles.productsTitle}
            style={{ color: colors.text }}
          >
            {categoryFilter ? `${categoryFilter} Products` : "All Products"} ({filteredProducts.length})
          </h2>
          <div className={styles.productsGrid}>
            {filteredProducts.map(product => <ProductCard key={product.id} product={product} />)}
          </div>
        </div>

        {!searchTerm && !categoryFilter && (
          <Recommendations products={data} title="You Might Also Like" />
        )}
      </div>
    </div>
  );
}

export default Home;