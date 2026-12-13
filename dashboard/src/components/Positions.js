import React,{useState,useEffect} from "react";
import axios from "axios";
import API_BASE_URL from "../config";

const Positions = () => {

  const [allPositions,setAllPositions]=useState([]);

  useEffect(()=>{
  axios
    .get(`${API_BASE_URL}/allPositions`)
    .then((res) => setAllPositions(Array.isArray(res.data) ? res.data : []))
    .catch((error) => console.error("Failed to load positions:", error.message));
  },[])



  return (
    <>
      <h3 className="title">Positions ({allPositions.length})</h3>

      <div className="order-table">
        <table>
          <tr>
            <th>Product</th>
            <th>Instrument</th>
            <th>Qty.</th>
            <th>Avg.</th>
            <th>LTP</th>
            <th>P&L</th>
            <th>Chg.</th>
          </tr>

          {allPositions.map((stock,index)=>{
            const currValue=stock.price*stock.qty;
            const isProfit=currValue-stock.avg*stock.qty>=0;
            const profitClass=isProfit?"profit":"loss";
            const dayClass=stock.isLoss?"loss":"profit";


            return(
          <tr key={index}>
             <td>{stock.product}</td>
            <td>{stock.name}</td>
            <td>{stock.qty}</td>
            <td>{stock.avg.toFixed(2)}</td>
            <td>{stock.price.toFixed(2)}</td>
            <td className={profitClass}>
              {(currValue-stock.avg*stock.qty).toFixed(2)}
            </td>
            <td className={dayClass}>{stock.day}</td>
          </tr>
            )
          }
          )}
        </table>
      </div>
    </>
  );
};

export default Positions;
