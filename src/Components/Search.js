import React from "react";

function Search({searchTerm, setSearchTerm}){
    return(
        <div style={{ position: "relative", maxWidth: "400px" }}>
            <input
                type="text"
                placeholder="🔍 Search for products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                    padding: "15px 20px",
                    width: "100%",
                    borderRadius: "25px",
                    border: "2px solid #e1e8ed",
                    fontSize: "16px",
                    outline: "none",
                    transition: "border-color 0.3s ease",
                    boxShadow: "0 2px 5px rgba(0,0,0,0.1)"
                }}
                onFocus={(e) => e.target.style.borderColor = "#667eea"}
                onBlur={(e) => e.target.style.borderColor = "#e1e8ed"}
            />
        </div>
    );
}

export default Search;