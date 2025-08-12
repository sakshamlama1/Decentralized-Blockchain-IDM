import validator from "validator";
import "./index.css";

/**
 * Handles the Implementation for Rendering the Profile Functional Component.
 * 
 * @param props 
 */
function Profile() {
    /**
     * Gets the User Data Stored in the Local Storage upon User Login/Register.
     * Gets the Role of the User from the Retrieved User Data.
     */
    const userDataValue = localStorage.getItem('userData');
    const userData = JSON.parse(userDataValue);

    /**
     * Renders the User Profile.
     * Allows the User to View their Profile, including their:
     * Role, Username, Email, Age, Decentralized Identitifier (DID) and Verification Key (Verkey).
     */
    return (
        <div className="profile-container">
            <span><p>Profile</p></span>
            <div className="profile-sub-container">
                <div className="profile-content">
                    <label>Role:</label>
                    { userData.role === "User" ?  
                        <input type="text" value={"User (Common User)"} readOnly></input>
                        :
                        <input type="text" value={"Steward (Admin User)"} readOnly></input>
                    }
                </div>
                <div className="profile-content">
                    <label>Username:</label>
                    { validator.isAlphanumeric(userData.username) ? 
                        <input type="text" value={userData.username} readOnly></input> 
                        :
                        <input type="text" value={"N/A"} readOnly></input> 
                    }
                </div>
                <div className="profile-content">
                    <label>Email:</label>
                    { validator.isEmail(userData.email) ? 
                        <input type="text" value={userData.email} readOnly></input> 
                        :
                        <input type="text" value={"N/A"} readOnly></input> 
                    }
                </div>
                <div className="profile-content">
                    <label>Age:</label>
                    { validator.isNumeric(userData.age.toString()) ? 
                        <input type="number" value={userData.age} readOnly></input> 
                        :
                        <input type="text" value={"N/A"} readOnly></input> 
                    }
                </div>
                <div className="profile-content">
                    <label>DID:</label>
                    { validator.isAlphanumeric(userData.did) ? 
                        <input type="text" value={userData.did} readOnly></input>
                        :
                        <input type="text" value={"N/A"} readOnly></input>
                    }
                </div>
                <div className="profile-content">
                    <label>Verkey:</label>
                    { validator.isAlphanumeric(userData.verkey) ? 
                        <input type="text" value={userData.verkey} readOnly></input>
                        :
                        <input type="text" value={"N/A"} readOnly></input>
                    }
                </div>
            </div>
        </div>
    )
}

export default Profile;