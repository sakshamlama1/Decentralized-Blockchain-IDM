import crypto from "crypto";
import PoolLedgerController from "./PoolLedgerController.js";
import indy from 'indy-sdk';
const { createAndStoreMyDid } = indy;
import { getPoolHandle, getStewardDID, getStewardWalletHandle } from "../server.js";
import { 
    deleteTransaction, 
    getRetentionTime, 
    getTransactionsInfo, 
    submitUserFeedback, 
    submitUserSupportRequest, 
    updateRetentionTime, 
    updateUserDetails 
} from "../database.js";

/**
 * UserDashboardController Handles the Logic for Implementing the User Dashboard Functionalities.
 */
class UserDashboardController {

    /** 
     * User Views their Transactions.
     * 
     * @param req
     * @param res
     */ 
    async viewTransactions(req, res) {
        try {
            // Retrieves the DID from the Request made by the Client.
            const { did } = req.query;
            const poolHandle = getPoolHandle();

            // Creates the Get Attribute Request to Retrieve the User ID.
            const getAttributeRequest = await PoolLedgerController.createGetAttributeRequest(did, did, "transactionAttributes", null, null);
            if (getAttributeRequest === null) {
                res.send({ error: 'Failed to View Transactions. Unable to Retrieve the User ID.' });
                return;
            }

            // Submits the Get Attribute Request to the Pool Ledger to Retrieve the User ID.
            const getAttributeRequestResult = await PoolLedgerController.submitAttributeRequest(poolHandle, getAttributeRequest, 
                "VIEW TRANSACTIONS: RETRIEVED USER ID");
            if (getAttributeRequestResult === null) {
                res.send({ error: "Failed to View Transactions. Unable to Retrieve the User ID." });
                return;
            }

            // Retrieves the User ID from the Submitted Get Attribute Request Result.
            const attributes = JSON.parse(getAttributeRequestResult.result.data);
            const userID = attributes.transactionAttributes.userID;

            // Gets the Retention Time and Transactions Information. 
            const retentionTime = await getRetentionTime(userID);
            const transactions = await getTransactionsInfo(userID);
            if (transactions === null) {
                res.send({ error: "All Transactions have been Deleted from the Application." });
                console.log('All ')
                return;
            }

            // Gets the Time Difference between the Current Time and the Retention Time.
            const retentionTimeInMs = parseInt(retentionTime) * 60 * 60 * 1000;
            const timeDifference = Date.now() - retentionTimeInMs;
            const timeDifferenceDate = new Date(timeDifference);

            // Gets the Valid Transactions.
            const validTransactions = transactions.filter(transaction => new Date(transaction.date_time) >= timeDifferenceDate);

            // Gets the Retention Timestamps for each of the Valid Transactions.
            const retentionTimestamps = [];
            for(let i = 0; i < validTransactions.length; i++) {
                const date = new Date(new Date(validTransactions[i].date_time).getTime() + retentionTimeInMs);
                const dateString = date.toLocaleDateString();
                const timeString = date.toLocaleTimeString();
                const dateAndTime = `${dateString} ${timeString}`;
                retentionTimestamps.push(dateAndTime);
            }

            // Gets the Transaction and Request IDs of Valid Transactions From the Pool Ledger.
            const ledgerTxnData = [];
            for(let i = 0; i < validTransactions.length; i++) {
                const seqNo = validTransactions[i].seqNo;

                // Creates the Get Txn Request to Retrieve the Transaction and Request ID.
                const getTxnRequest = await PoolLedgerController.createGetTxnRequest(did, "DOMAIN", seqNo);
                if (getTxnRequest === null) {
                    res.send({ error: "Error Viewing Transactions. Unable to Retrieve the Transaction and Request ID." });
                    return;
                }

                // Submits the Get Txn Request to the Pool Ledger to Retrieve the Transaction and Request ID.
                const getTxnRequestResult = await PoolLedgerController.submitTxnRequest(poolHandle, getTxnRequest);
                if (getTxnRequestResult === null) {
                    res.send({ error: "Error Viewing Transactions. Unable to Retrieve the Transaction and Request ID." });
                    return;
                }

                // Retrieves the Transaction and Request ID from the Submitted Get Txn Request Result.
                const reqID = getTxnRequestResult.result.reqId === null ? getTxnRequestResult.reqId : getTxnRequestResult.result.reqId;
                const txnID = getTxnRequestResult.result.data.txnMetadata.txnId;
                ledgerTxnData.push({
                    req_id: reqID,
                    txn_id: txnID
                });
            }

            // Gets the Invalid Transactions.
            const invalidTransactions = transactions.filter(transaction => new Date(transaction.date_time) < timeDifference);

            // Deletes the Invalid Transactions from the Transaction Table.
            for(let i = 0; i < invalidTransactions.length; i++) {
                await deleteTransaction(invalidTransactions[i].id); 
            }
            
            // Sends a Success Response to the Client.
            res.send({ 
                message: "Successfully Retrieved your Transactions", 
                transactionData: validTransactions, 
                retentionTimestamps: retentionTimestamps,
                ledgerTxnData, ledgerTxnData,
                retentionTime: retentionTime,
                transactionsDeleted: invalidTransactions.length,
                error: null 
            });
        } catch (error) {
            // Sends an Error Response to the Client.
            res.send({ error: "Failed to Retrieve your Transactions." });
            console.error("Failed to Retrieve Transactions.");
            return null;
        }   
    }

    /** 
     * Updates the User Details.
     * 
     * @param req
     * @param res
     */ 
    async updateUserDetails(req, res) {
        try {
            // Retrieves the User ID, Username, Email and Age from the Request made by the Client.
            const { userID, username, email, age } = req.body;

            // Updates the User Details in the User Table.
            await updateUserDetails(userID, username, email, age); 

            // Sends a Success Response to the Client.
            res.send({ message: "Successfully Updated your Details", error: null });
        } catch (error) {
            // Sends an Error Response to the Client.
            res.send({ error: "Failed to Update your Details." });
            console.error("Error Updating User Details.");
        }   
    }

    /** 
     * Submits the User Support Request.
     * 
     * @param req
     * @param res
     */ 
    async submitUserSupportRequest(req, res) {
        try {
            // Retrieves the User ID and Support Request from the Request made by the Client.
            const { userID, supportRequest } = req.body;

            // Submits the User Support Request in the User Table.
            await submitUserSupportRequest(userID, supportRequest); 

            // Sends a Success Response to the Client.
            const message = "We have recieved your Support Request. We will respond to you through your Email.";
            res.send({ message: message, error: null });
        } catch (error) {
            // Sends an Error Response to the Client.
            res.send({ error: "Failed to Submit your Support Request." });
            console.error("Failed to Submit User Support Request.");
        }   
    }

    /** 
     * Submits the User Feedback.
     * 
     * @param req
     * @param res
     */ 
    async submitUserFeedback(req, res) {
        try {
            // Retrieves the User ID and Feedback from the Request made by the Client.
            const { userID, feedback } = req.body;

            // Submits the User Feedback in the User Table.
            await submitUserFeedback(userID, feedback); 
            
            // Sends a Success Response to the Client.
            const message = `We have recieved your Feedback and will aim to incorporate your Feedback in the next Version of the Application.`;
            res.send({ message: message, error: null });
        } catch (error) {
            // Sends an Error Response to the Client.
            res.send({ error: "Failed to Submit your Feedback." });
            console.error("Failed to Submit User Feedback.");
        }   
    }

    /** 
     * Updates the Existing User DID to the New User DID.
     * 
     * @param req
     * @param res
     */ 
    async updateExistingDID(req, res) {
        try {  
            // Retrieves the Existing User DID from the Request made by the Client.
            const { existingDID } = req.body;
            const poolHandle = getPoolHandle();
            const stewardDID = getStewardDID();
            const stewardWH = getStewardWalletHandle();
            
  
            // Creates the Get Attribute Request to Retrieve the User ID and Wallet Handle.
            const getAttributeRequest = await PoolLedgerController.createGetAttributeRequest(existingDID, existingDID, 
                'transactionAttributes', null, null);
            if (getAttributeRequest === null) {
                res.send({ error: 'Failed to Update your Existing DID to your New DID. Unable to Retrieve your Attributes.' });
                return;
            }   

            // Submits the Get Attribute Request to the Pool Ledger to Retrieve the User ID and Wallet Handle.
            const getAttributeRequestResult = await PoolLedgerController.submitAttributeRequest(poolHandle, getAttributeRequest,
                "UPDATE EXISTING USER DID: RETRIEVED USER ATTRIBUTES");
            if (getAttributeRequestResult === null) {
                res.send({ error: `Failed to Update your Existing DID to your New DID. Unable to Retrieve your Attributes.` });
                return;
            }

            // Retrieves the User ID and Wallet Handle from the Submitted Get Attribute Request Result.
            const attributes = JSON.parse(getAttributeRequestResult.result.data);
            const userID = attributes.transactionAttributes.userID;
            const walletHandle = attributes.transactionAttributes.walletHandle;

            // Randomly Generates the Seed for Creating and Storing the New User DID and Verkey in the User Wallet.
            const userGeneratedRandomSeed = crypto.randomBytes(32).toString('base64');
            const didInfo = await createAndStoreMyDid(walletHandle, { seed: userGeneratedRandomSeed });
            const newDID = didInfo[0];
            const newVerkey = didInfo[1];

            // Creates the New Identity Request for Establishing the New User Identity with the New User DID and Verkey.
            const newUserIdentityRequest = await PoolLedgerController.createUserIdentityRequest(stewardDID, newDID, newVerkey, null, null);
            if (newUserIdentityRequest === null) {
                res.send({ error: "Failed to Update your Existing DID to your New DID. Error Creating your New Identity Request." });
                return;
            }
            
            // Signs and Submits the New Identity Request to the Pool Ledger to Create the New DID.
            const newUserIdentityRequestResult = await PoolLedgerController.signAndSubmitRequest(poolHandle, stewardWH, stewardDID, 
                newUserIdentityRequest, userID, "CREATED NEW USER DID");
            if (newUserIdentityRequestResult === null) {
                res.send({ error: `Failed to Update your Existing DID to your New DID. Error Submitting your New Identity Request 
                to the Pool Ledger.` });
                return;
            }

            // Updates the User Attributes for Updating the Existing DID Transaction.
            const raw = {
                transactionAttributes: {
                    userID: attributes.transactionAttributes.userID,
                    walletID: attributes.transactionAttributes.walletID,
                    walletKey: attributes.transactionAttributes.walletKey,
                    walletHandle: attributes.transactionAttributes.walletHandle,
                    role: attributes.transactionAttributes.role
                }
            }

            // Creates the New Attribute Request to Create the New User Attributes using the new DID.
            const newAttributeRequest = await PoolLedgerController.createAttributeRequest(newDID, newDID, null, raw, null);

            // Signs and Submits the New Attribute Request to the Pool Ledger to Create the New User Attributes using the new DID.
            const newAttributeRequestResult = await PoolLedgerController.signAndSubmitRequest(poolHandle, walletHandle, newDID, 
                newAttributeRequest, userID, "CREATED NEW USER ATTRIBUTES");
            if (newAttributeRequestResult === null) {
                res.send({ error: `Failed to Update your Existing DID to your New DID. Unable to Sign and Submit New Attribute Request 
                to the Pool Ledger.` });
                return;
            }

            // Creates the Previous Attribute Request to Update the Existing user DID and Attributes.
            const previousAttributeRequest = await PoolLedgerController.createAttributeRequest(existingDID, existingDID, null, 
                { transactionAttributes: null }, null);

            // Signs and Submits the Previous Attribute Request to the Pool Ledger to Update the Existing user DID and Attributes.
            const previousAttributeRequestResult = await PoolLedgerController.signAndSubmitRequest(poolHandle, walletHandle, existingDID, 
                previousAttributeRequest, userID, "UPDATED EXISTING USER DID AND ATTRIBUTES");
            if (previousAttributeRequestResult === null) {
                res.send({ error: `Failed to Update your Existing DID to your New DID. Unable to Sign and Submit Previous DID Attribute Request
                to the Pool Ledger.` });
                return;
            }

            // Sends a Success Response to the Client.
            const message = `Successfully Updated your New User DID: ${newDID} and your New Verification Key: ${newVerkey}.\n
            Please save your New User DID and Verification Key. You can now Log In using only your New DID.`
            res.send({ 
                message: message,
                did: newDID,
                verkey: newVerkey,
                error: null,
            }); 
        } catch (error) {
            // Sends an Error Response to the Client.
            res.send({ error: "Failed to Update your Existing DID to your New DID." });
            console.error('Failed to Update the Existing User DID to the New User DID.');
        }   
    }

    /** 
     * Retrieves the Retention Time for the Transactions made by the User.
     * 
     * @param req
     * @param res
     */ 
    async getRetentionTime(req, res) {
        try {
            // Retrieves the User ID from the Request made by the Client.
            const { userID } = req.query;

            // Retrieves the Retention Time for the Transactions made by the User.
            const retentionTime = await getRetentionTime(userID);
            if (retentionTime === null) {
                res.send({ error: "Failed to Retrieve the Retention Time." });
                return;
            } 

            // Sends a Success Response to the Client.
            res.send({ message: "Successfully Retrieved your Retention Time", retentionTime: retentionTime, error: null });
        } catch (error) {
            // Sends an Error Response to the Client.
            res.send({ error: "Failed to Retrieve your Retention Time." });
            console.error("Failed to Retrieve the Retention Time.");
        }   
    }

    /** 
     * Updates the Retention Time for the Transactions made by the User
     * 
     * @param req
     * @param res
     */ 
    async updateRetentionTime(req, res) {
        try {
            // Retrieves the User ID and Retention Time from the Request made by the Client.
            const { userID, retentionTime } = req.body;

            // Updates the Retention Time for the Transactions made by the User.
            await updateRetentionTime(userID, retentionTime);

            // Sends a Success Response to the Client.
            res.send({ message: "Successfully Updated your Retention Time", error: null });
        } catch (error) {
            // Sends an Error Response to the Client.
            res.send({ error: "Failed to Update your Retention Time." });
            console.error("Failed to Update Retention Time.");
        }   
    }

}

export default new UserDashboardController();