import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { User, Home, Login, Register, HelpAndSupport } from './screen';

/**
 * Handles the Implementation for Rendering the App Functional Component.
 * 
 * @param props 
 */
function App() {
  const home = <Home />;
  const user = <User />
  const login = <Login />;
  const register = <Register />;
  const helpAndSupport = <HelpAndSupport />;
  const profile = <User userItemClicked={true} index={0} />;
  const transactions = <User userItemClicked={true} index={1} />;
  const settings =<User userItemClicked={true} index={2} />;

  /**
   * Renders the Screens of the Web Application by:
   * Setting up the Routes for each Web Application Screen with a specific Routh Path.
   */
  return (
    <>
      <Router>
        <Routes>
          <Route path='/' element={home}></Route>
          <Route path='/login' element={login}></Route>
          <Route path='/register' element={register}></Route> 
          <Route path='/user' element={user}></Route>
          <Route path='/user/settings' element={settings}></Route>
          <Route path='/user/profile' element={profile}></Route>
          <Route path='/user/transactions' element={transactions}></Route>
          <Route path='/help-and-support' element={helpAndSupport}></Route>
        </Routes>
      </Router>
    </>
  );
}

export default App;
