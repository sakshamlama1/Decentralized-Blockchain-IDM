import { addNewTransaction } from '../database.js';
import indy from 'indy-sdk';
const { 
    buildNymRequest, 
    buildGetNymRequest, 
    buildAttribRequest, 
    buildGetAttribRequest, 
    buildGetTxnRequest, 
    signAndSubmitRequest, 
    submitRequest 
} = indy;

/** 
 * PoolLedgerController Handles the Logic for Interacting with the Pool Ledger to:
 * 1. Creates the User Identity and Attribute Requests.
 * 2. Creates the Get Requests (to retrieve the User Identity, Attribute and Transaction Data stored on the Pool Ledger).
 * 3. Signs and Submits User Identity and Attribute Requests to the Pool Ledger.
 * 4. Submits the Attribute and Transaction Requests to the Pool Ledger.
 */ 
class PoolLedgerController {

    /** 
     * Creates the User Identity Request.
     * 
     * @param submitterDid
     * @param targetDid
     * @param verkey
     * @param alias
     * @param role
     * @returns userIdentityRequest 
     * */ 
    async createUserIdentityRequest(submitterDid, targetDid, verkey, alias, role) {
        try {
            // Creates the User Identity Request.
            const userIdentityRequest = await buildNymRequest(submitterDid, targetDid, verkey, alias, role);
            console.log("Successfully Created the User Identity Request:", userIdentityRequest);
            return userIdentityRequest;
        } catch (error) {
            console.error("Error Creating the User Identity Request because of", error);
            return null;
        }   
    }

    /** 
     * Creates the Attribute Request.
     * 
     * @param submitterDid
     * @param targetDid
     * @param hash
     * @param raw
     * @param enc
     * @returns attributeRequest 
     * */ 
    async createAttributeRequest(submitterDid, targetDid, hash, raw, enc) {
        try {
            // Creates the Attribute Request.
            const attributeRequest = await buildAttribRequest(submitterDid, targetDid, hash, raw, enc);
            console.log("Successfully Created the Attribute Request:", attributeRequest);
            return attributeRequest;
        } catch (error) {
            console.error("Error Creating the Attribute Request because of", error);
            return null;
        }   
    }

    /** 
     * Creates the Get Request to Retrieve the User Identity Data from the Pool Ledger.
     * 
     * @param submitterDid
     * @param targetDid
     * @returns getUserIdentityRequest 
     */ 
    async createGetUserIdentityRequest(submitterDid, targetDid) {
        try {
            // Creates the Get User Identity Request.
            const getUserIdentityRequest = await buildGetNymRequest(submitterDid, targetDid);
            console.log("Successfully Created the Get User Identity Request:", getUserIdentityRequest);
            return getUserIdentityRequest;
        } catch (error) {
            console.error("Error Creating the Get User Identity Request because of", error);
            return null;
        }   
    }

    /** 
     * Creates the Get Request to Retrieve the Attribute Data from the Pool Ledger.
     * 
     * @param submitterDid
     * @param targetDid
     * @param raw
     * @param hash
     * @param enc
     * @returns getAttributeRequest 
     */ 
    async createGetAttributeRequest(submitterDid, targetDid, raw, hash, enc) {
        try {
            // Creates the Get Attribute Request.
            const getAttributeRequest = await buildGetAttribRequest(submitterDid, targetDid, raw, hash, enc);
            console.log("Successfully Created the Get Attribute Request:", getAttributeRequest);
            return getAttributeRequest;
        } catch (error) {
            console.error("Error Creating the Get Attribute Request because of", error);
            return null;
        }   
    }

    /** 
     * Creates the Get Request to Retrieve the Transactions Data from the Pool Ledger.
     * 
     * @param submitterDid
     * @param ledgerType
     * @param seqNo
     * @returns txnRequest 
     * */ 
    async createGetTxnRequest(submitterDid, ledgerType, seqNo) {
        try {
            // Creates the Get Transaction Request.
            const getTxnRequest = await buildGetTxnRequest(submitterDid, ledgerType, seqNo);
            console.log("Successfully Created the Get Transaction Request:", getTxnRequest);
            return getTxnRequest;
        } catch (error) {
            console.error("Error Creating the Get Transaction Request because of", error);
            return null;
        }   
    }

    /** 
     * Signs and Submits the Request to the Pool Ledger.
     * If Succcessfully Signed and Submitted, Results in the Valid Transaction.
     * 
     * @param poolHandle
     * @param walletHandle
     * @param submitterDid
     * @param request
     * @param userID
     * @param txnType
     * @returns requestResult 
     * */ 
    async signAndSubmitRequest(poolHandle, walletHandle, submitterDid, request, userID, txnType) {
        try {            
            // Signs and Submits the Request to the Pool Ledger.
            const requestResult = await signAndSubmitRequest(poolHandle, walletHandle, submitterDid, request);
            if (requestResult.op === 'REJECT' || requestResult.result.data === null) {
                console.log("Signing and Submitting Request to the Pool Ledger is Rejected.");
                return null;
            }
            console.log("Successfully Signed and Submitted Request to the Pool Ledger:", requestResult);

            // Retrieves the Current Date ond Time of the Transaction.
            const transactionDateAndTime = new Date();

            // Retrieves the Sequence Number of the Transaction.
            let seqNo = 0;
            if (txnType === 'LOGIN USER' || txnType === 'LOGIN STEWARD') {
                seqNo = requestResult.result.seqNo;
            } else {
                seqNo = requestResult.result.txnMetadata.seqNo;
            }

            // Adds the Transaction to the Transaction Table.
            const transaction = await addNewTransaction(seqNo, transactionDateAndTime, txnType, userID);
            if (transaction === null) {
                console.log("Signing and Submitting Request to the Pool Ledger is Rejected.");
                return null;
            }

            return requestResult;
        } catch (error) {
            console.error("Error Signing and Submitting Request to the Pool Ledger because of", error);
            return null;
        }
    }   

    /** 
     * Submits the Attribute Request to the Pool Ledger.
     * If Succcessfully Submitted, Results in the Valid Transaction.
     * 
     * @param poolHandle
     * @param attributeRequest
     * @param userID
     * @param txnType
     * @returns attributeRequestResult 
     * */ 
    async submitAttributeRequest(poolHandle, attributeRequest, txnType) {
        try {
            // Submits the Attribute Request to the Pool Ledger.
            const attributeRequestResult = await submitRequest(poolHandle, attributeRequest);
            if (attributeRequestResult.op === 'REJECT' || attributeRequestResult.result.data === null) {
                console.log("Submitting Attribute Request to the Pool Ledger is Rejected.");
                return null;
            }
            console.log("Successfully Submitted Attribute Request to the Pool Ledger:", attributeRequestResult);

            // Retrieves the Current Date ond Time of the Transaction.
            const transactionDateAndTime = new Date();

            // Retrieves the User ID and Sequence Number of the Transaction.
            const attributes = JSON.parse(attributeRequestResult.result.data);
            const userID = attributes.transactionAttributes.userID;
            const seqNo = attributeRequestResult.result.seqNo;

            // Adds the Transaction to the Transaction Table.
            const transaction = await addNewTransaction(seqNo, transactionDateAndTime, txnType, userID);
            if (transaction === null) {
                console.log("Submitting Attribute Request to the Pool Ledger is Rejected.");
                return null;
            }

            return attributeRequestResult;
        } catch (error) {
            console.error("Error Submitting the Attribute Request to the Pool Ledger because of", error);
            return null;
        }
    } 

    /** 
     * Submits the Transaction Request to the Pool Ledger.
     * 
     * @param poolHandle
     * @param txnRequest
     * @returns txnRequestResult 
     * */ 
    async submitTxnRequest(poolHandle, txnRequest, txnType) {
        try {
            // Submits the Transaction Request to the Pool Ledger.
            // Note: A transaction does not get added to the transaction table for submitting the transaction request.
            const txnRequestResult = await submitRequest(poolHandle, txnRequest);
            if (txnRequestResult.op === 'REJECT' || txnRequestResult.result.data === null) {
                console.log("Submitting Transaction Request to the Pool Ledger is Rejected.");
                return txnRequestResult;
            }

            console.log("Successfully Submitted Transaction Request to the Pool Ledger:", txnRequestResult);
            return txnRequestResult;
        } catch (error) {
            console.error("Error Submitting the Transaction Request to the Pool Ledger because of", error);
            return null;
        }
    } 
}

export default new PoolLedgerController();