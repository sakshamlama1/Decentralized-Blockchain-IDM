import axios from "axios";
import Header from "../../components/Header";
import "./index.css"
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import validator from "validator";

/**
 * Handles the Implementation for Rendering the Login Screen.
 */
function Login() {
  const navigate = useNavigate();
  const [did, setDID] = useState('');

  /**
   * Handles the User to Log into the Application.
   * Creating a POST Request with the Login Route made to the Server Side.
   */
  const login = async () => {
    if (validator.isAlphanumeric(did)) {
      try {
        const response = await axios.post('http://localhost:3001/login', { did });
        if (response.data.error === null) {
          alert(response.data.message);
          const userData = {
            userID: response.data.userData.id,
            username: response.data.userData.username,
            email: response.data.userData.email,
            age: response.data.userData.age,
            verkey: response.data.verkey,
            did: did,
            role: response.data.role
          }
          localStorage.setItem('isLoggedIn', true);
          localStorage.setItem('userData', JSON.stringify(userData));
          navigate('/user');
        } else {
          alert(response.data.error);
        }
      } catch (error) {
        console.error("Error fetching data. You have Failed to Log In.");
      } 
    } else {
      alert("Invalid DID. Please try again.");
    }
  };

  /**
   * Renders the Login Screen.
   * Allows the User to Input their DID to Login.
   */
  return(
      <div>
        <Header headerType={'login'} />
        <div className="login-container">
          <div className="login-box">
            <div className="login-title" id="login-component">
                <p className='login-title'>User Log In</p>
            </div>
            <div className="login-inputs" id="did-components">
                <label className="inputs-label">DID<span>*</span></label>
                <input type="text" placeholder="DID" id="did-id" className="did-textfield" value={did} onChange={(e) => setDID(e.target.value)}></input>
            </div>
            <div className="login-btn-container" id="login-components">
                <button className="btn-secondary" onClick={login}>Log In</button>
            </div>
          </div>
        </div>
      </div>
  )
}

export default Login;