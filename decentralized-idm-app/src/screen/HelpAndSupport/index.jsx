import React from "react";
import Header from "../../components/Header";
import axios from "axios";
import validator from "validator";
import "./index.css";

/**
 * Handles the Implementation for Rendering the Help And Support Screen.
 */
function HelpAndSupport() {
    
    /**
     * Gets the Is Logged In Stored in the Local Storage.
     */
    const isLoggedIn = localStorage.getItem('isLoggedIn');

    /**
     * Gets the User Data Stored in the Local Storage upon User Login/Register.
     */
    const userDataValue = localStorage.getItem('userData');
    const userData = JSON.parse(userDataValue);

    /**
     * Handles the User Sending Support Request.
     * Creating a POST Request with the Submit Support Request Route made to the Server Side.
     */
    const sendSupportRequest = async () => {
        const supportRequest = prompt("How can we help you? Please write in the prompt below your support request:");
        if (supportRequest !== null) {
            if (supportRequest.length !== 0) {
                try {
                    if (userData !== null) {
                        const userID =  validator.escape(userData.userID.toString());
                        const response = await axios.post('http://localhost:3001/submit-support-request', { userID, supportRequest });
                        if (response.data.error === null) {
                            alert(response.data.message);
                        } else {
                            alert(response.data.error);
                        }
                    } else {
                        alert("Invalid User Data.");
                    }
                } catch (error) {
                    alert("Error fetching data. Failed to Submit your Support Request.");
                }
            } else {
                alert("Invalid Support Request. Please Try Again.");
            }
        } else {
            alert("Missing Support Request. Please Try Again.");
        }
    }; 

    /**
     * Renders the Help and Support Screen.
     * Allows the User to Understand more about the Application by reading the information provided.
     */
    return (
        <div className="help-and-support-component">
            { isLoggedIn === "true" ? <Header /> : <Header headerType={"home"} /> }
            <div className="help-and-support-content">
                <div className="help-and-support-title-component">Help and Support</div>
                { isLoggedIn === "true" && 
                    <button className='support-btn' onClick={() => sendSupportRequest()}>Send Support Request</button> 
                }
                <div className="help-and-support-details">
                    <div className='description-component'>
                        <p className='about'>
                            <b className="description-title">About Us:</b><br></br>
                            Welcome to our Blockchain-Powered Identity Management Application. Protect your identity 
                            from theft and fraud with our application and have better control over your identity. Instead of relying on 
                            centralized respositories we harness the properties of Blockchain Technology such Data Integrity and 
                            Decentralization. The Hyperledger Indy Distributed Ledger provides a Decentralized and Self-Sovereign 
                            Blockchain Network that enhances the security and privacy of controlling and managing your Identity. 
                            Moreover, our User Interface is designed to allow for a simple and intuitive user experience that 
                            enhances the usability of our application, allowing our users to trust that their identity is safe with us.
                        </p>
                        <p className='guide'>
                            <b>Functionality Guide:</b>
                            <ol>
                                <div className="guide-element">
                                    <li>Register User:</li>
                                    To Register User you will have to enter values for the following inputs: Username, Email, Age and Wallet ID
                                    and Wallet Key. Click the "Create and Open Wallet" button that will create a Wallet using the Wallet ID and 
                                    Wallet Key followed by opening the Wallet and generating a Wallet Handle. Then click 'Generate DID and Verkey'
                                    button that will generate your DID and Verkey which you must save so that you can later Login. Your DID
                                    acts like your traditional password for authentication, so the security of handling your DID is in your hands.
                                    Lastly, click 'Register' button to finally Register yourself which will save your identity in the Hyperledger
                                    Indy's Pool Ledger.
                                    <br></br><br></br>
                                </div>
                                <div className="guide-element">
                                    <li>Login User:</li>
                                    To Login User you will have to enter your DID and then press the 'Login' button and if authentication is
                                    successful by checking if your identity exists on the Blockchain, you will be redirected to your User Dashboard. 
                                    If your forget your DID, you must contact the admin team by emailing them at: admin@gmail.com to have your DID reset.
                                    That's why it's really important your secure your DID the same way you will remember and protect your password to
                                    improve your experience while using the Application.
                                    <br></br><br></br>
                                </div>
                                <div className="guide-element">
                                    <li>User Dashboard:</li>
                                    The User Dashboard is the User Interface that you as a user are presented with when you Register/Login to the Application.
                                    The User Dashboard allows you to view your profile, transactions and managing your settings and allowing yourself to 
                                    Logout and Submit Support Request for 1-to-1 communication with the admin team for support.
                                    <br></br><br></br>
                                </div>
                                <div className="guide-element">
                                    <li>View Profile:</li>
                                    To View Profile you will click on the Profile button in the User Dashboard to view your Details such as your:
                                    Role, Username, Email, Age, DID and Verkey. These details you cannot edit directly from your Profile as these values
                                    are read only.
                                    <br></br><br></br>
                                </div>
                                <div className="guide-element">
                                    <li>View Transactions:</li>
                                    To View Transactions you will click on the Transactions button in the User Dashboard to view all the blockchain transactions 
                                    made by you while using the application. The transactions are displayed in a table format to easily visualize the 
                                    different properties of the transactions made along with the retention time of how long each transaction is going to be visible
                                    to the user on the UI, for ensuring privacy by limiting data exposure. For each transaction you can see their transaction and request
                                    id, sequence number, the timestamp of when the transaction was recorded on the distributed ledger, its retention timestamp by when
                                    the transaction will be hidden from the user and the type of transaction made to the distributed ledger.  
                                    <br></br><br></br>
                                </div>
                                <div className="guide-element">
                                    <li>Manage Settings:</li>
                                    To Manage Settings you will click on the Settings button in the User Dashboard. The Settings is divided into Account Settings and Privacy
                                    Controls. The Account Settings allows you to change your details, delete your account and wallet and provide feedback. While the Privacy
                                    Controls allows you to update your existing DID and the retention time for all the blockchain transactions made by you while using the
                                    Application.
                                    <br></br>
                                </div>
                            </ol>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default HelpAndSupport;