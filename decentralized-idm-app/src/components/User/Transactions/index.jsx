import { useEffect, useState } from "react";
import axios from 'axios';
import validator from "validator";
import "./index.css"

/**
 * Handles the Implementation for Rendering the Transactions Functional Component.
 */
function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [retentionTime, setRetentionTime] = useState(0);

    /**
     * Gets the User Data Stored in the Local Storage upon User Login/Register.
     */
    const userDataValue = localStorage.getItem('userData');
    const userData = JSON.parse(userDataValue);
    
    /**
     * Gets all the valid Transactions when the User opens the Transactions Page:
     * Creating a GET Request with the View Transactions Route made to the Server Side.
     */
    useEffect(() => {
        const getTransactions = async () => {
            try {
                if (localStorage.getItem('userData') !== null) {    
                    const did = validator.escape(userData.did);
                    const response = await axios.get('http://localhost:3001/view-transactions', {
                        params: {
                            did: did
                        }
                    });
                    
                    if (response.data.error === null) {
                        if (response.data.transactionsDeleted >= 5) {
                            alert(`There have been ${response.data.transactionsDeleted} Transactions Deleted 
                            Since You Last Viewed Your Transactions.`);
                        }
                        
                        const processedData = [];
                        for(let i = 0; i < response.data.transactionData.length; i++) {
                            processedData.push({
                                id: response.data.transactionData[i].id,
                                txn_id: response.data.ledgerTxnData[i].txn_id,
                                request_id: response.data.ledgerTxnData[i].req_id,
                                seq_no: response.data.transactionData[i].seqNo,
                                txn_timestamp: response.data.transactionData[i].date_time,
                                retention_timestamp: response.data.retentionTimestamps[i], 
                                transaction_type: response.data.transactionData[i].txn_type,
                            });
                        }
                        setRetentionTime(response.data.retentionTime);
                        setTransactions(processedData);    
                    } else {
                        alert(response.data.error);
                    }
                } else {
                    alert("Invalid User Data.");
                }    
            } catch (error) {
                console.error('Error fetching transactions. Failed to Retrieve your Transactions.');
            }
        };
        getTransactions();
    }, [userData.did]);    

    /**
     * Renders the Transactions Functional Component.
     * Allows the User to View all their Valid Blockchain Transactions.
     */
    return(
        <div className="view-transactions-container">
            <div className="view-transactions-table">
                <span>
                    <p>Transactions<p id="retention-time-text">Retention Time: {retentionTime} Hour(s)</p></p>
                </span>
                <table className="table table-hover">
                    <thead>
                        <tr>
                            <th>Transaction ID</th>
                            <th>Request ID</th>
                            <th>Sequence Number</th>
                            <th>Transaction Timestamp</th>
                            <th>Retention Timestamp</th>
                            <th>Transaction Type</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.map((item) => (
                            <tr key={item.id}>
                                <td className="transaction-item">{item.txn_id}</td>
                                <td className="transaction-item">{item.request_id}</td>
                                <td className="transaction-item">{item.seq_no}</td>
                                <td className="transaction-item">{item.txn_timestamp}</td>
                                <td className="transaction-item">{item.retention_timestamp}</td>
                                <td className="transaction-item">{item.transaction_type}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default Transactions;