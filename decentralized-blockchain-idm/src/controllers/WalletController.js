import indy from 'indy-sdk';
const { createWallet, openWallet, closeWallet, deleteWallet } = indy;
import { deleteUserAccount } from '../database.js';
import { getPoolHandle } from '../server.js';
import PoolLedgerController from './PoolLedgerController.js';

/** 
 * WalletController Handles the Logic for Implementing the Self-Sovereign Identity User Wallet.
 */ 
class WalletController {

    /** 
     * Creates the Self-Sovereign Identity User Wallet.
     * 
     * @param req
     * @param res
     */
    async createUserWallet(req, res) {
        try { 
            // Retrieves the User Wallet ID and Wallet Key from the Request made by the Client.
            const { walletID, walletKey } = req.body;

            const walletConfig = { id: walletID };
            const walletCredentials = { key: walletKey };

            // Creates a New User Self-Sovereign Identity Wallet.
            await createWallet(walletConfig, walletCredentials);

            // Sends a Success Response to the Client.
            res.send({ message: 'Successfully Created your New Wallet.' , error: null });
            console.log('Successfully Created a New User Wallet.');
        } catch (error) {
            // Sends an Error Response to the Client.
            res.send({ error: 'Failed to Create your New Wallet.' });
            console.error("Failed to Create a New User Wallet because of", error);
        }   
    }

    /** 
     * Opens the Self-Sovereign Identity User Wallet to Register the New User.
     * 
     * @param req
     * @param res
     */
    async openUserWalletRegister(req, res) {
        try {
            // Retrieves the Wallet ID and Wallet Key from the Request made by the Client.
            const { walletID, walletKey } = req.body;

            const walletConfig = { id: walletID };
            const walletCredentials = { key: walletKey };
    
            // Opens the User Wallet for User Registration.
            const walletHandle = await openWallet(walletConfig, walletCredentials);

            // Sends a Success Response to the Client.
            res.send({ message: "Successfully Opened your Wallet.", userWalletHandle: walletHandle, error: null });
            console.log('Successfully Opened the User Wallet.');
        } catch (error) {
            // Sends an Error Response to the Client.
            res.send({ error: "Failed to Open your Wallet" });
            console.error("Failed to Open the User Wallet because of", error);
        }   
    }

    /** 
     * Opens the Self-Sovereign Identity User Wallet to Log In the Existing User.
     * 
     * @param walletId
     * @param walletKey
     * @returns walletHandle
     */
    async openUserWalletLogin(walletId, walletKey) {
        try {
            const walletConfig = { id: walletId };
            const walletCredentials = { key: walletKey };

            // Opens the User Wallet for User Login.
            const walletHandle = await openWallet(walletConfig, walletCredentials);

            console.log("Successfully Opened the User Wallet.");
            return walletHandle;
        } catch (error) {
            console.error("Failed to Open the User Wallet because of", error);
            return null;
        }
    }

    /** 
     * Closes the Self-Sovereign Identity User Wallet.
     * 
     * @param req
     * @param res
     */
    async closeUserWallet(req, res) {
        try {
             // Retrieves the DID from the Request made by the Client.
            const { did } = req.body;

            const poolHandle = getPoolHandle();

            // Creates the Get Attribute Request to Retrieve the User Wallet Handle.
            const getAttributeRequest = await PoolLedgerController.createGetAttributeRequest(did, did, "transactionAttributes", null, null);
            if (getAttributeRequest === null) {
                res.send({ error: 'Failed to Close the User Wallet. Unable to Retrieve the User Wallet Handle.' });
                return;
            }   

            // Submits the Get Attribute Request to the Pool Ledger to Retrieve the User Wallet Handle.
            const getAttributeRequestResult = await PoolLedgerController.submitAttributeRequest(poolHandle, getAttributeRequest, 
                "CLOSE WALLET: RETRIEVED USER WALLET HANDLE");
            if (getAttributeRequestResult === null) {
                res.send({ error: 'Failed to Close the User Wallet. Unable to Retrieve the User Wallet Handle.' });
                return;
            }
            
            // Retrieves the User Wallet Handle from the Submitted Get Attribute Request Result.
            const attributes = JSON.parse(getAttributeRequestResult.result.data);
            const walletHandle = attributes.transactionAttributes.walletHandle;

            // Closes the User Wallet using the Retrieved Wallet Handle.
            await closeWallet(walletHandle);

            // Sends a Success Response to the Client.
            res.send({ message: 'Successfully Closed your Wallet.', error: null });
            console.log('Successfully Closed the User Wallet.');
        } catch (error) {
            // Sends an Error Response to the Client.
            res.send({ error: 'Failed to Close your Wallet.' });
            console.error("Failed to Close the User Wallet because of", error);
        }   
    }

    /** 
     * Deletes the Self-Sovereign Identity User Account and Wallet.
     * 
     * @param req
     * @param res
     */
    async deleteUserAccountAndWallet(req, res) {
        try {
            // Retrieves the DID from the Request made by the Client.
            const { did } = req.body;
            const poolHandle = getPoolHandle();

            // Creates the Get Attribute Request to Retrieve the User Data.
            const getAttributeRequest = await PoolLedgerController.createGetAttributeRequest(did, did, 'transactionAttributes', null, null);
            if (getAttributeRequest === null) {
                res.send({ error: 'Failed to Close the User Wallet. Unable to Retrieve the User Data.' });
            }   

            // Submits the Get Attribute Request to the Pool Ledger to Retrieve the User Data.
            const getAttributeRequestResult = await PoolLedgerController.submitAttributeRequest(poolHandle, getAttributeRequest,
                "DELETE WALLET: RETRIEVED USER DATA");
            if (getAttributeRequestResult === null) {
                res.send({ error: 'Failed to Close the User Wallet. Unable to Retrieve the User Data.' });
            }

            // Retrieves the User Data from the Submitted Get Attribute Request Result.
            const attributes = JSON.parse(getAttributeRequestResult.result.data);
            const userID = attributes.transactionAttributes.userID;
            const walletHandle = attributes.transactionAttributes.walletHandle;
            const walletID = attributes.transactionAttributes.walletID;
            const walletKey = attributes.transactionAttributes.walletKey;
            const walletConfig = { id: walletID };
            const walletCredentials = { key: walletKey };
            
            // Closes and Deletes the User Account and Wallet from the Pool Ledger and the Database.
            await closeWallet(walletHandle);
            await deleteWallet(walletConfig, walletCredentials);
            await deleteUserAccount(userID);

            // Sends a Success Response to the Client.
            res.send({ message: 'Successfully Deleted your Account and Wallet.', error: null });
            console.log('Successfully Deleted the User Account and Wallet.');
        } catch (error) {
            // Sends an Error Response to the Client.
            res.send({ error: 'Failed to Delete your Account and Wallet.' });
            console.error("Failed to Delete the User Account and Wallet because of", error);
        }   
    }
}

export default new WalletController();