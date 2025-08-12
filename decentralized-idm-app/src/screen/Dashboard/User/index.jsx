import { Profile, Settings, Transactions } from "../../../components";
import Header from "../../../components/Header";
import "./index.css";

/**
 * Handles the Implementation for Rendering the User Dashboard Screen.
 * 
 * @param props 
 */
function User(props) {
    const userItemClicked = props.userItemClicked;
    const indexOfItemClicked = props.index;
    const userItems = [<Profile />, <Transactions />, <Settings />];

    /**
     * Renders the User Dashboard Screen.
     * Allows the User to view the User Dashboard Screen and have access
     * to view their Profile, Transactions and manage Settings.
     */
    return (
        <div className="user-container">
            <Header headerType={'user'} />
            <div className="user-subcontainer">
                <div className="user-directory">
                    <ul className="user-items">
                        <a href="/user/profile" className="user-item"><li>Profile</li></a>
                        <a href="/user/transactions" className="user-item"><li>Transactions</li></a>
                        <a href="/user/settings" className="user-item"><li>Settings</li></a>
                    </ul>
                </div>
                <div className="user-content">
                    { !userItemClicked ? (
                        <div className="user-box">
                            <p>WELCOME TO BLOCKHAIN-POWERED IDENTITY MANAGEMENT APPLICATION</p>
                        </div>
                    ) : (
                        <div className="user-item-box">
                            <div className="user-item-content">
                                { userItems[indexOfItemClicked] }
                            </div>
                        </div>
                    )}
                </div> 
            </div>
        </div>
    ) 
}

export default User;

