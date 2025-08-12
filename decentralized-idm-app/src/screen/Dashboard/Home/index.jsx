import Header from "../../../components/Header";
import { NavLink } from "react-router-dom";
import "./index.css";

/**
 * Handles the Implementation for Rendering the Home Dashboard Screen.
 */
function Home() {

    /**
     * Renders the Home Dashboard Screen.
     * Allows the User to view the Home Dashboard Screen and have access
     * to use the Login/Register and the Help and Support buttons.
     */
    return (
        <div>
            <Header headerType={"home"} />
            <div className="home-component">
                <div className="left-home-content" id="home-section-content">
                    <div className="web-title-component">
                        <div className="web-title">Welcome to the Blockchain-Powered Identity Management Application</div>
                        <div className="web-subtitle">Hyperledger Indy: Enhancing Security and Privacy Model</div>    
                        <p>
                            Protect your identity from theft and fraud with our application and have better control over your Identity. 
                            The Hyperledger Indy Distributed Ledger provides a Decentralized and Self-Sovereign Blockchain Network, 
                            enhancing the security and privacy of your Identity. Our User Interface is designed to allow for a simple 
                            and intuitive user experience.
                        </p>     
                    </div>
                    <div className='home-buttons'>
                        <div className="home-buttons-content">
                            <NavLink className="navlink-l" exact to={`/register`}>
                                <button className='btn' id='secondary'>Register &gt;</button>  
                            </NavLink>  
                        </div>
                        <div className="home-buttons-content" id='help-support-id'>
                            <NavLink className="navlink-l" exact to={`/help-and-support`}>
                                <button className='btn'>Help and Support &gt;</button>  
                            </NavLink> 
                        </div>
                    </div>
                </div>
                <div className="right-home-content" id="home-section-content"></div>
            </div>
        </div>   
    ) 
}

export default Home;