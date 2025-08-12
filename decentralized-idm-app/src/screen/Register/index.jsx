import axios from "axios";
import Header from "../../components/Header";
import validator from 'validator';
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./index.css";

/**
 * Handles the Implementation for Rendering the Register Screen.
 */
function Register() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState(0);
  const [walletID, setWalletID] = useState('');
  const [walletKey, setWalletKey] = useState('');
  const [did, setDid] = useState('');
  const [verkey, setVerkey] = useState('');
  const [walletHandle, setWalletHandle] = useState(0);

  /**  
   * Checks for the Valid Inputs made by the User.
   */
  const validUserDetails = () => {
    if (!validator.isAlphanumeric(username)) {
      alert("Invalid Username. Please try again.");
      return false;
    } else if (!validator.isEmail(email)) {
      alert("Invalid Email. Please try again.");
      return false;
    } else if (!validator.isNumeric(age.toString()) || age < 18) {
      alert("Invalid Age. Age must be atleast 18. Please try again.");
      return false;
    }
    return true;
  }

  /**
   * Handles the User Registering their Identity into the Application.
   * Creating a POST Request with the Register Route made to the Server Side.
   */
  const register = async () => {
    if (validUserDetails()) {
      const hasUserSaved = prompt('Have you Copied and Saved your DID and Verkey? If you have, enter "Yes" to Complete Registeration.');
      if (hasUserSaved !== null) {
        if (hasUserSaved.toLowerCase() === 'yes') {
          try {
            const response = await axios.post('http://localhost:3001/register', { 
              username,
              email,
              age,
              walletID,
              walletKey,
              walletHandle,
              did,
              verkey
            });
            if (response.data.error === null) {
              alert(response.data.message);
              const userData = {
                userID: response.data.userID,
                username: username,
                email: email,
                age: age,
                verkey: verkey,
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
            alert("Error Fetching Data. You have Failed to Register.");
          }
        } else {
          alert("Please Copy and Save your DID and Verkey and Try Again.");
        }
      } else {
        alert("Invalid Response. Please Copy and Save your DID and Verkey and Try Again.");
      }
    }
  };

  /**
   * Handles the User Creating their Wallet.
   * Creating a POST Request with the Create User Wallet Route made to the Server Side.
   */
  const createUserWallet = async () => {
    if (!validator.isAlphanumeric(walletID)) {
      alert("Invalid Wallet ID. Please try again.");
    } else if (!validator.isAlphanumeric(walletKey)) {
      alert("Invalid Wallet Key. Please try again.");
    } else {
      try {
        const response = await axios.post('http://localhost:3001/create-user-wallet', { walletID, walletKey });
        if (response.data.error === null) {
          console.log(response.data.message);
          await openUserWallet(); // Open the User Wallet after Creating the New User Wallet.
        } else {
          alert(response.data.error);
        }
      } catch (error) {
        alert('Error Fetching Data.');
      }
    }
  };

  /**
   * Handles the User Opening their Wallet.
   * Creating a POST Request with the Open User Wallet Route made to the Server Side.
   */
  const openUserWallet = async () => {
    try {
      const response = await axios.post('http://localhost:3001/open-user-wallet', { walletID, walletKey });
      if (response.data.error === null) {
        setWalletHandle(response.data.userWalletHandle);
        alert(response.data.message);
        document.getElementById('create-wallet-container').style.display = 'none';
        document.getElementById('create-did-container').style.display = 'flex';
      } else {
        alert(response.data.error);
      }
    } catch (error) {
      alert('Error Fetching Data.');
    }
  };

  /**
   * Handles the User Creating their DID.
   * Creating a POST Request with the Create User DID Route made to the Server Side.
   */
  const createUserDID = async () => {
    if (walletHandle !== 0) {
      try {
        const response = await axios.post('http://localhost:3001/create-user-did', { walletHandle });
        if (response.data.error === null) {
          setDid(response.data.did);
          setVerkey(response.data.verkey);
          alert(response.data.message);
          document.getElementById('create-did-container').style.display = 'none';
          document.getElementById('register-user-container').style.display = 'flex';
        } else {
          alert(response.data.error);
        }
      } catch (error) {
        alert('Error Fetching Data.');
      }
    } else {
      alert("Invalid Wallet Handle.");
    }
  };

  /**
   * Renders the Register Screen.
   * Allows the User to Input their Username, Email, Age, Wallet ID and Wallet Key,
   * that generates their Wallet Handle, Decentralized Identity (DID) and 
   * Verification Key (Verkey) to Register.
   */
  return (
    <div>
        <Header headerType={'register'} />
        <div className="register-container">
          <div className="register-box">
            <div className="register-subcontainer">
              <div className="register-title-component" id="register-component">
                <p className='register-title'>Register User</p>
              </div>
              <div className="register-inputs" id="username-component">
                  <label className="inputs-label">Username <span>*</span></label>
                  <input type="text" placeholder="Username" id="username" className="username-textfield" value={username} onChange={(e) => setUsername(e.target.value)}></input>
              </div>
              <div className="register-inputs" id="email-component">
                  <label className="inputs-label">Email <span>*</span></label>
                  <input type="email" placeholder="Email" id="email" className="email-textfield" value={email} onChange={(e) => setEmail(e.target.value)}></input>
              </div>
              <div className="register-inputs" id="age-component">
                  <label className="inputs-label">Age <span>*</span></label>
                  <input type="number" placeholder="Age" id="age" className="age-textfield" value={age} onChange={(e) => setAge(e.target.value)}></input>
              </div>
              <div className="register-inputs" id="wallet-component">
                  <label className="inputs-label">Wallet ID <span>*</span></label>
                  <input type="text" placeholder="Wallet ID" id="walletId" className="walletId-textfield" value={walletID} onChange={(e) => setWalletID(e.target.value)}></input>
              </div>
              <div className="register-inputs" id="wallet-component">
                <label className="inputs-label">Wallet Key <span>*</span></label>
                <input type="text" placeholder="Wallet Key" id="walletKey" className="walletKey-textfield" value={walletKey} onChange={(e) => setWalletKey(e.target.value)}></input>
              </div>
              <div className="register-inputs" id="wallet-handle-component">
                  <label className="inputs-label">Wallet Handle <span>*</span></label>
                  <input type="number" placeholder="Wallet Handle" id="walletHandle" className="walletHandle-textfield" value={walletHandle} onChange={(e) => setWalletHandle(e.target.value)} readOnly></input>
              </div>
              <div className="register-inputs" id="did-component">
                <label className="inputs-label">DID<span>*</span></label>
                <input type="text" placeholder="DID" id="did" className="did-textfield" value={did} onChange={(e) => setDid(e.target.value)} readOnly></input>
              </div>
              <div className="register-inputs" id="verkey-component">
                <label className="inputs-label">Verkey<span>*</span></label>
                <input type="text" placeholder="Verkey" id="verkey" className="verkey-textfield" value={verkey} onChange={(e) => setVerkey(e.target.value)} readOnly></input>
              </div>
            </div>
            <div className="register-inputs" id="reset-component">
              <a href="/register">Reset Register Form</a>
            </div>
            <div className="register-buttons">
              <div className="register-btn-container" id="create-wallet-container">
                  <button className="btn create-wallet" onClick={createUserWallet}>Create and Open Wallet</button>
              </div>
              <div className="register-btn-container" id="create-did-container">
                  <button className="btn create-did" onClick={createUserDID}>Generate DID and Verkey</button>
              </div>
              <div className="register-btn-container" id="register-user-container">
                  <button className="btn register-user" onClick={register}>Register</button>
              </div>
            </div>
          </div>
        </div>
    </div>
  )
}

export default Register;