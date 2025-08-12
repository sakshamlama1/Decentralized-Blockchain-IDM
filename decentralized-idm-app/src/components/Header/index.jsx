import "./index.css";
import axios from "axios";
import { NavLink, useNavigate } from "react-router-dom";
import UserLogout from "../../images/logout.png";
import validator from "validator";

/**
 * Handles the Implementation for Rendering the Header Functional Component.
 * 
 * @param props 
 */
function Header(props) {
    const navigate = useNavigate();

    /**
     * Gets the User Data Stored in the Local Storage upon User Login/Register.
     */
    const userDataValue = localStorage.getItem('userData');
    const userData = JSON.parse(userDataValue);

    /**
     * Handles the User Logout Functionality when the User Logs Out:
     * Creating a POST Request with the Close User Wallet Route made to the Server Side.
     */
    const userLogout = async () => {
        try {
            const did = validator.escape(userData.did);
            const response = await axios.post('http://localhost:3001/close-user-wallet', { did });
            if (response.data.error === null) {
                alert(response.data.message);
                localStorage.setItem('userData', null);
                localStorage.setItem('isLoggedIn', false);
                navigate('/');
            } else {
                alert(response.data.error)
            }
          } catch (error) {
            alert("Error fetching Data. Failed to Close your Wallet.");
        } 
    };
    
    /**
     * Renders the Header Functional Component based on the argument 'type' provided.
     * 
     * @param type
     */
    function renderHeaders(type) {
        switch(type) {
            case 'login':
                return (
                    <div className="auth-button-component">
                        <div className='header-buttons'>
                            <NavLink className="navlink-l" exact to={`/register`}>
                                <button className='btn' id='secondary'>Register &gt;</button>  
                            </NavLink>  
                        </div>
                    </div>
                );
            case 'register':
                return (
                    <div className="auth-button-component">
                        <div className='header-buttons'>
                            <NavLink className="navlink-l" exact to={`/login`}>
                                <button className='btn' id='primary'>Login &gt;</button>  
                            </NavLink>  
                        </div>
                    </div>
                );
            case 'user':
                return (
                    <div className="auth-button-component">
                        <div className="help-and-support">
                            <NavLink className="navlink-l" exact to={`/help-and-support`}>
                                <button className='btn' id='secondary'>Help and Support &gt;</button>  
                            </NavLink>  
                        </div>
                        <div className='btn user-username' id='primary'>Username: { userData.username }</div>  
                        <button href="#" className='logout-btn' onClick={() => userLogout()}><img alt='' src={UserLogout}></img></button>
                    </div>
                )
            case 'home':
                return (
                    <div className="auth-button-component">
                        <div className='header-buttons'>
                            <NavLink className="navlink-l" exact to={`/login`}>
                                <button className='btn' id='primary'>Login &gt;</button>  
                            </NavLink>  
                            <NavLink className="navlink-l" exact to={`/register`}>
                                <button className='btn' id='secondary'>Register &gt;</button>  
                            </NavLink>  
                        </div>
                    </div>
                )
            default:
                return (
                    <></>
                )
        }
    }

    /**
     * Renders the Header Functional Component with the User Page being Displayed, when the User is Logged In.
     */
    function renderToUserTitle() {
        return (
            <a href="/user">
                Blockchain-powered Identity Management Application
            </a>
        )
    }

    /**
     * Renders the Header Functional Component with the Home Page being Displayed, when the User is not Logged In.
     */
    function renderToHomeTitle() {
        return (
            <a href="/">
                Blockchain-Powered Identity Management Application
            </a>
        )
    }

    /**
     * Renders the Header Functional Component. The Render changes based on:
     * If the User is Logged in or not and the Header Type as the Prop Input.
     */
    return (
        <>
            <header className="header-component">
                <div className='header-title'>
                    { localStorage.getItem('isLoggedIn') === "true" ? renderToUserTitle() : renderToHomeTitle() }
                </div>
                {renderHeaders(props.headerType)}
                
            </header>
        </>
    )
}

export default Header;