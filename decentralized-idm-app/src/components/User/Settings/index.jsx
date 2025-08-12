import "./index.css";
import axios from 'axios';
import validator from "validator";
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

/**
 * Handles the Implementation for Rendering the Settings Functional Component.
 * 
 * @param props 
 */
function Settings() {
    const navigate = useNavigate();
    const [retentionTime, setRetentionTime] = useState(15);

    /**
     * Gets the User Data Stored in the Local Storage upon User Login/Register.
     */
    const userDataValue = localStorage.getItem('userData');
    const userData = JSON.parse(userDataValue); 

    /**
     * Gets the Retention Time when the User opens the Settings Page:
     * Creating a GET Request with the Retention Time Route made to the Server Side.
     */
    useEffect(() => {
        async function getRetentionTime() {
            try {
                if (localStorage.getItem('userData') !== null) {
                    const userID = validator.escape(userData.userID.toString());
                    const response = await axios.get('http://localhost:3001/retention-time', { 
                    params: {
                        userID: userID
                    } 
                    });
                    if (response.data.error === null) {
                        setRetentionTime(response.data.retentionTime);
                    } else {
                        alert(response.data.error)
                    }
                } else {
                    alert('Invalid User Data.');
                }
            } catch (error) {
                alert("Error Fetching Data. Failed to Retrieve your Retention Time.");
            } 
        }
        getRetentionTime();
    }, [userData.userID]);

    /** 
     * Updates the User Details (username, email and age).
     * Allows the User to provide new username, email and age, which gets updated with the previous username, email and age.
     * If the User cancels one of the updates, the previous user details remains the same.
     */
    const updateUserDetails = async () => {
        let newUsername = prompt(`Your current Username is: ${userData.username}\nIf you want to change your Username please enter your new Username:`);
        if (newUsername === null || !validator.isAlphanumeric(newUsername)) {
            alert("Invalid Username. Please Try Again.");
            return;
        } 
     
        let newEmail = prompt(`Your current Email is: ${userData.email}\nIf you want to change your Email please enter your new Email:`);
        if (newEmail === null || !validator.isEmail(newEmail)) {
            alert("Invalid Email. Please Try Again.");
            return;
        } 

        let newAge = prompt(`Your current Age is: ${userData.age}\nIf you want to change your Age please enter your new Age:`);
        if (newAge === null || !validator.isNumeric(newAge.toString())) {
            alert("Invalid Age. Please try again.");
            return;
        } else if (newAge < 18) {
            alert("Invalid Age. Age must be atleast 18. Please try again.");
            return;
        }        

        userData.username = newUsername;
        userData.email = newEmail;
        userData.age = newAge;

        /**
         * Handles the User Updating User Details.
         * Creating a POST Request with the Update User Details Route made to the Server Side.
         */
        try {
            if (userData !== null) {
                const username = userData.username;
                const email = userData.email;
                const age = userData.age;
                const userID = validator.escape(userData.userID.toString());
                const response = await axios.post('http://localhost:3001/update-user-details', { userID, username, email, age });
                if (response.data.error === null) {
                    alert(response.data.message);
                    localStorage.setItem('userData', JSON.stringify(userData));
                    navigate("/user/settings");
                } else {
                    alert(response.data.error)
                }
            } else {
                alert("Invalid User Data.");
            }
            
        } catch (error) {
            alert("Error Fetching Data. Failed to Update your Details.");
        } 
    };

    /**
     * Handles the User Deleting their Account and Wallet.
     * Creating a POST Request with the Delete User Account Wallet Route made to the Server Side.
     */
    const deleteUserAccountAndWallet = async () => {
        try {
            if (userData !== null) {
                const did = validator.escape(userData.did);
                const response = await axios.post('http://localhost:3001/delete-user-account-wallet', { did });
                if (response.data.error === null) {
                    alert(response.data.message);
                    localStorage.setItem('userData', null);
                    localStorage.setItem('isLoggedIn', false);
                    navigate('/');
                } else {
                    alert(response.data.error)
                }
            } else {
                alert('Invalid User Data.');
            }
          } catch (error) {
            alert("Error Fetching Data. Failed to Delete your User Account and Wallet.");
        } 
    };

    /**
     * Handles the User Providing Feedback.
     * Creating a POST Request with the Submit Feedback Route made to the Server Side.
     */
    const provideFeedback = async () => {
        const feedback = prompt("How can we Improve the Application? Please write in the prompt below your Feedback:");
        if (feedback !== null) {
            if (feedback.length !== 0) {
                try {
                    if (userData !== null) {
                        const userID = validator.escape(userData.userID.toString());
                        const response = await axios.post('http://localhost:3001/submit-feedback', { userID, feedback });
                        if (response.data.error === null) {
                            alert(response.data.message);
                        } else {
                            alert(response.data.error);
                        }
                    } else {
                        alert('Invalid User Data.');
                    }
                } catch (error) {
                    alert('Error fetching data. Failed to Submit your Feedback.');
                }
            } else {
                alert("Invalid Feedback. Please Try Again.");
            }
        } else {
            alert("Invalid Feedback. Please Try Again.");
        }
    }; 

    /**
     * Handles the User Updating their DID.
     * Creating a POST Request with the Update Existing DID Route made to the Server Side.
     */
    const updateUserDid = async () => {
        try {
            if (userData !== null) {
                const existingDID = validator.escape(userData.did);
                const response = await axios.post('http://localhost:3001/update-existing-did', { existingDID });
                if (response.data.error === null) {
                    alert(response.data.message);
                    userData.did = validator.escape(response.data.did);
                    userData.verkey = validator.escape(response.data.verkey);
                    localStorage.setItem('userData', JSON.stringify(userData));
                    navigate("/user/settings");
                } else {
                    alert(response.data.error)
                }
            } else {
                alert('Invalid User Data.');
            }
        } catch (error) {
            alert("Error Fetching Data. Failed to Update your Existing DID to your New DID.");
        }  
    };

    /** 
     * Changes the Retention Time made by the User by moving the Slider.
     * 
     * @param e
     */
    const changeRetentionTime = (e) => {
        const newRetentonTime = e.target.value;
        setRetentionTime(newRetentonTime);
    };

    /**
     * Handles the Update of User Details.
     * Creating a POST Request with the Update User Details Route made to the Server Side.
     */
    const updateRetentionTime = async () => {
        try {
            if (userData !== null) {
                const userID = validator.escape(userData.userID.toString());
                const response = await axios.post('http://localhost:3001/update-retention-time', { userID, retentionTime });
                if (response.data.error === null) {
                    alert(response.data.message);
                } else {
                    alert(response.data.error)
                }
            } else {
                alert('Invalid User Data.');
            }
        } catch (error) {
            alert("Error Fetching Data. Failed to Update your Retention Time.");
        }  
    };

    /**
     * Renders the Settings Functional Component.
     * Allows the User to Update User Details, Delete User Account and Wallet, Provide Feedback,
     * Update Existing User DID and Updating the Retention Time.
     */
    return(
        <div className="settings-container">
            <span><p>Settings</p></span>
            <div className="settings-component">
                <div className="settings-content">
                    <p id="settings-subtitle">1. Account Settings:</p>
                    <div className='account-settings-container'>
                        <div className='account-settings-content'>
                            <label>A. Update Details, such as Username, Email, and Age:</label>
                            <button className='btn settings-button' onClick={updateUserDetails}>Update User Details</button>
                        </div>
                        <div className="account-settings-content">
                            <label>B. Delete Account Permanently from the Pool Ledger and the Entire System:</label>
                            <button className='btn settings-button' onClick={deleteUserAccountAndWallet}>Delete User Account and Wallet</button>
                        </div>
                        <div className="account-settings-content" id='help-and-support-link'>
                            <label>C. Provide Feedback for us to Improve the Functionality of the Application:</label>
                            <button className='btn settings-button' onClick={provideFeedback}>Provide Feedback</button>
                        </div>
                    </div>
                    <p id="settings-subtitle">2. Privacy Controls:</p>
                    <div className='account-settings-container'>
                        <div className="account-settings-content">
                            <label>A. Update Existing DID by Replacing it with a New DID:</label>
                            <button className='btn settings-button' onClick={updateUserDid}>Update Existing User DID</button>
                        </div>
                        <div className="account-settings-content">
                            <label>B. Update Retention Time for Transactions to be Retained in the Pool Ledger until they get Deleted:</label>
                            <input type='range' id='retention-slider' min="1" max="24" onChange={changeRetentionTime} value={retentionTime} />
                            <div id="retention-slider-value">{retentionTime} Hour(s)</div>
                            <button className='btn settings-button' onClick={updateRetentionTime}>Update Retention Time</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Settings;