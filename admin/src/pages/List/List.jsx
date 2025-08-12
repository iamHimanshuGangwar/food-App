import React, { useEffect, useState } from "react";
import "./List.css";
import axios from "axios";
import { toast } from "react-toastify";

const List = ({url}) => {
  // Base URL
  

  // State for the food list
  const [list, setList] = useState([]);

  // Function to fetch the list
  const fetchList = async () => {
    try {
      const response = await axios.get(`${url}/api/food/list`); // Corrected template literals
      
      if (response.data.success) {
        setList(response.data.data);
      } else {
        toast.error("Error fetching the food list");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to fetch the food list");
    }
  };

  const removeFood = async (foodId) => {
    try {
      const response = await axios.post(`${url}/api/food/remove`, { id: foodId }); // Fixed template literals
      if (response.data.success) {
        toast.success("Food item removed successfully!");
        await fetchList(); // Refresh the list after removal
      } else {
        toast.error("Failed to remove food item");
      }
    } catch (error) {
      console.error("Error removing food item:", error);
      toast.error("Error occurred during removal");
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  return (
    <div className="list add flex-col">
      <p>All Foods List</p>
      <div className="list-table">
        <div className="list-table-format title">
          <b>Image</b>
          <b>Name</b>
          <b>Category</b>
          <b>Price</b>
          <b>Action</b>
        </div>
        {list.map((item, index) => (
          <div key={index} className="list-table-format">
            <img
              src={`${url}/images/${item.image}`} // Corrected template literals for image URL
              alt={item.name || "Food item"} // Added fallback for alt attribute
              onError={(e) => {
                e.target.src = "/default-image-path.jpg"; // Handle broken image links
              }}
            />
            <p>{item.name}</p>
            <p>{item.category}</p>
            <p>{item.price}</p>
            <p
              onClick={() => removeFood(item._id)}
              className="cursor"
              style={{ color: "red", cursor: "pointer" }}
            >
              X
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default List;
