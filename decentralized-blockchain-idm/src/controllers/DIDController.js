import crypto from 'crypto';
import indy from 'indy-sdk';
const { createAndStoreMyDid } = indy;

/**
 * DIDController Handles the Logic for Managing User Decentralized Identifier (DID) and Verification Key (Verkey). 
 */
class DIDController {

    /**
     * Creates and Stores the User DID and Verkey in the User Wallet.
     * 
     * @param req 
     * @param res 
     */
    async createUserDIDAndVerkey(req, res) {
        try {
            // Retrieves the Wallet Handle from the Request made by the Client.
            const { walletHandle } = req.body;

            // Randomly Generates a 256-bit Seed for Creating and Storing the User DID and Verkey in the User Wallet.
            const userGeneratedRandomSeed = crypto.randomBytes(32).toString('base64');
            const didInfo = await createAndStoreMyDid(walletHandle, { seed:  userGeneratedRandomSeed });
            const did = didInfo[0]; 
            const verkey = didInfo[1];

            // Sends a Success Response to the Client.
            res.send({ 
                message: "Successfully Created User DID and Verification Key.\nIMPORTANT: PLEASE SAVE YOUR DID AND VERKEY.",
                did: did,
                verkey: verkey,
                error: null
            });
            console.log(`Successfully Created your DID: ${did} and Verification Key: ${verkey}.`);
        } catch (error) {
            // Sends an Error Response to the Client.
            res.send({ error: "Failed to Create your DID and Verification Key." });
            console.error("Failed to Create User DID and Verification Key because of", error);
        }   
    }
}

export default new DIDController();