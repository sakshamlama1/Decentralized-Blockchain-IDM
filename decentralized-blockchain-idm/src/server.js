import express from 'express';
import cors from 'cors';
import AuthController from './controllers/AuthController.js';
import DIDController from './controllers/DIDController.js';
import WalletController from './controllers/WalletController.js';
import UserDashboardController from './controllers/UserDashboardController.js';
import PoolLedgerController from './controllers/PoolLedgerController.js';
import { addNewUser, connection, createUserTable, createTransactionTable, getUserID } from './database.js';
import indy from 'indy-sdk';
const { 
  createPoolLedgerConfig, 
  deletePoolLedgerConfig,
  openPoolLedger, 
  closePoolLedger, 
  setProtocolVersion,
  createWallet,
  openWallet,
  createAndStoreMyDid,
  closeWallet,
  deleteWallet
} = indy;

const app = express();
app.use(express.json());
app.use(cors());

// Pool Ledger Details.
let pool = {
  configName: "dl_pool1",
  poolHandle: 0,
  poolConfig: {
    genesis_txn: "../../indy-sdk/cli/docker_pool_transactions_genesis"
  },
  runTimePoolConfig: {},
}

// Steward (Admin User) Details.
let steward = {
  walletID: "walletID!111!",
  walletKey: "walletKey!111!",
  walletHandle: 0,
  did: "",
  verkey: "",
  seed: `000000000000000000000000Steward1`,
}

/**
 * Returns the Pool Handle of the Ledger Pool.
 * 
 * @returns pool.poolHandle
 */
export function getPoolHandle() {
  return pool.poolHandle;
}

/**
 * Returns the Wallet Handle of the Steward (Admin User).
 * 
 * @returns steward.walletHandle
 */
export function getStewardWalletHandle() {
  return steward.walletHandle;
}

/**
 * Returns the DID of the Steward (Admin User).
 * 
 * @returns steward.did
 */
export function getStewardDID() {
  return steward.did;
}

/** 
 * Initializes the Blockchain Network.
 */ 
async function initializeBlockchainNetwork() {
  try {   
    // Sets the Protocol Version for the Pool Ledger.    
    await setProtocolVersion(2);

    // Creates the Configuration for the Pool Ledger.
    await createPoolLedgerConfig(pool.configName, pool.poolConfig);
    console.log("Successfully Created the Pool Ledger Configuration.");

    // Opens the Configurated Pool Ledger.
    pool.poolHandle = await openPoolLedger(pool.configName, pool.runTimePoolConfig);
    setTimeout(async () => {
      console.log("Successfully Opened the Configurated Pool Ledger.");
    }, 1000);
    
    // If the Pool Handle is Valid, Blockchain Network has been Successfully Initialized.
    // Else the Application Terminates with Failed Connection with the Blockchain Network.
    setTimeout(async () => {
      if (pool.poolHandle !== null) {
        console.log("Successfully Connected with the Blockchain Network.");
      } else {
        console.log("Failed Connection with the Blockchain Network. Invalid Pool Handle.");
        connection.end();
        process.exit();
      }
    }, 2000);
  } catch (error) {
    console.error("Failed Connection with the Blockchain Network because of", error);
    await deletePoolLedgerConfig(pool.configName);
    process.exit();
  }
}

/**
 * Terminates the Blockchain Network.
 */   
async function terminateBlockchainNetwork() {
  try {
    // Closes the Configurated Pool Ledger.
    if (pool.poolHandle !== null) {
      await closePoolLedger(pool.poolHandle);
      console.log("Successfully Closed the Configurated Pool Ledger.");
    }

    // Deletes the Pool Ledger Configuration.
    setTimeout(async () => {
      await deletePoolLedgerConfig(pool.configName);
      console.log("Successfully Deleted the Pool Ledger Configuration.");
    }, 1000);

    setTimeout(async () => {
      console.log("Successfully Terminated the Blockchain Network.")
    }, 2000);
  } catch (error) {
    console.error("Failed to Terminate the Blockchain Network because of", error);
  }
}

/**
 * Logs In the Steward (Admin User) Internally.
 * 
 * @param stewardID
 */   
async function loginSteward(stewardID) {
  // Creates the Get User Identity Request to Login the Steward.
  const getUserIdentityRequest = await PoolLedgerController.createGetUserIdentityRequest(steward.did, steward.did);
  
  // Signs and Submits the Steward Login Request to the Pool Ledger to Login the Steward.
  await PoolLedgerController.signAndSubmitRequest(pool.poolHandle, steward.walletHandle, steward.did, 
    getUserIdentityRequest, stewardID, "LOGIN STEWARD"); 
}   

/**
 * Registers the New Steward (Admin User) Internally.
 */  
async function registerSteward() {
  // Adds the New Steward to the User Table in the MySQL Database.
  await addNewUser('steward1', 'steward1@gmail.com', 30, 5, 'steward');
  const stewardID = await getUserID('steward1');        

  // Creates the User Identity Request to Register the New Steward.
  const userIdentityRequest = await PoolLedgerController.createUserIdentityRequest(steward.did, steward.did, 
    steward.verkey, null, "STEWARD");

  // Signs and Submits the New Identity Request to the Pool Ledger to Register the New Steward
  await PoolLedgerController.signAndSubmitRequest(pool.poolHandle, steward.walletHandle, steward.did, 
    userIdentityRequest, stewardID, "REGISTER STEWARD");
}

/**
 * Starts the Blockchain-Powered Identity Management Server Application.
 * */   
initializeBlockchainNetwork()
.then(async () => {   
  const PORT = process.env.PORT || 3001;
  setTimeout(() => {
    // Starts the Server Application.
    const server = app.listen(PORT, async () => {
      console.log(`Server is running on http://localhost:${PORT}`);

      // Creates the User and Transaction Table.
      await createUserTable();
      await createTransactionTable();

      // Creates and Opens the Steward Wallet.
      // Creates and Stores the Steward DID and Verkey in the Steward Wallet.
      await createWallet({ id: steward.walletID }, { key: steward.walletKey });
      steward.walletHandle = await openWallet({ id: steward.walletID }, { key: steward.walletKey });
      [steward.did, steward.verkey] = await createAndStoreMyDid(steward.walletHandle, { seed: steward.seed });

      // Retrieves the User ID from the User Table.
      const stewardID = await getUserID('steward1'); 

      // Authenticates the Steward (Admin User).
      stewardID !== null ? loginSteward(stewardID) : registerSteward();

      // Creates the HTTP Routes for Client-Server Communication.
      app.post('/login', AuthController.login); 
      app.post('/register', AuthController.register); 
      app.post('/create-user-did', DIDController.createUserDIDAndVerkey); 
      app.post('/create-user-wallet', WalletController.createUserWallet);
      app.post('/open-user-wallet', WalletController.openUserWalletRegister); 
      app.post('/close-user-wallet', WalletController.closeUserWallet); 
      app.post('/delete-user-account-wallet', WalletController.deleteUserAccountAndWallet); 
      app.get('/view-transactions', UserDashboardController.viewTransactions) 
      app.post('/update-user-details', UserDashboardController.updateUserDetails); 
      app.post('/update-existing-did', UserDashboardController.updateExistingDID); 
      app.post('/submit-support-request', UserDashboardController.submitUserSupportRequest);
      app.post('/submit-feedback', UserDashboardController.submitUserFeedback);
      app.get('/retention-time', UserDashboardController.getRetentionTime); 
      app.post('/update-retention-time', UserDashboardController.updateRetentionTime);
    });

    // Terminates the Server Application.
    process.on('SIGINT', async () => {
      await closeWallet(steward.walletHandle);
      await deleteWallet({ id: steward.walletID }, { key: steward.walletKey });
      terminateBlockchainNetwork();
      connection.end();
      server.close();
      setTimeout(() => {
        console.log("Disconnected from Database... The Server Application Terminated...")
      }, 3000);
    });
  }, 3000); 
}).catch(error => {
  console.error('Failed to initialize the Blockchain Network because of', error);
  process.exit();
}); 