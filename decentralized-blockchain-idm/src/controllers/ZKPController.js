import indy from 'indy-sdk';
const { generateNonce, proverCreateMasterSecret, proverCreateProof, verifierVerifyProof } = indy;

/** 
 * ZKPController Handles the Logic for Implementing the Zero-Knowledge Proof (ZKP).
 */ 
class ZKPController {

    /** 
     * Creates the ZKP Proof Request.
     * 
     * @param typeOfRequest
     * @returns proofReq 
     * */ 
    async getProofReq(typeOfRequest) {
        let proofReq = null;
        const nonce = await generateNonce();
        if (typeOfRequest === 'register') {
            proofReq = {
                nonce: nonce,
                name: "Proof Request",
                version: "1.0",
                requested_attributes: {
                    "username_referent": { name: "username" },
                    "email_referent": { name: "email" },
                    "age_referent": { name: "age" },
                    "walletID_referent": { name: "walletID" },
                    "walletKey_referent": { name: "walletKey" },
                    "walletHandle_referent": { name: "walletHandle" },
                    "did_referent": { name: "did" },
                    "verkey_referent": { name: "verkey" }
                },
                requested_predicates: {},
            };
        } else if (typeOfRequest === 'login') {
            proofReq = {
                nonce: nonce,
                name: "Proof Request",
                version: "1.0",
                requested_attributes: {
                    "did_referent": { name: "did" }
                },
                requested_predicates: {},
            };
        }
        return proofReq;
    }

    /** 
     * Creates the ZKP Requested Credentials.
     * 
     * @param typeOfRequest
     * @param selfAttestedAttributes
     * @returns requestedCredentials 
     * */ 
    async getRequestedCredentials(typeOfRequest, selfAttestedAttributes) {
        let requestedCredentials = null;
        if (typeOfRequest === 'register') {
            requestedCredentials = {
                self_attested_attributes: {
                    "username_referent": selfAttestedAttributes[0].toString(),
                    "email_referent": selfAttestedAttributes[1].toString(),
                    "age_referent": selfAttestedAttributes[2].toString(),
                    "walletID_referent": selfAttestedAttributes[3].toString(),
                    "walletKey_referent": selfAttestedAttributes[4].toString(),
                    "walletHandle_referent": selfAttestedAttributes[5].toString(),
                    "did_referent": selfAttestedAttributes[6].toString(),
                    "verkey_referent": selfAttestedAttributes[7].toString()
                },
                requested_attributes: {},
                requested_predicates: {} 
            };
        } else if (typeOfRequest === 'login') {
            requestedCredentials = {
                self_attested_attributes: {
                    "did_referent": selfAttestedAttributes[0].toString()
                },
                requested_attributes: {},
                requested_predicates: {}
            };
        }
        return requestedCredentials;
    }

    /**
     * Prover Creates the ZKP Proof.
     *  
     * @param typeOfRequest
     * @param requestedAttributes
     * @param walletHandle
     * @returns [zkpProof, zkpProofReq]
     */ 
    async generateZKPProof(typeOfRequest, requestedData, walletHandle) {
        try {   
            // Prover (User) Generates the ZKP Proof Request.
            const zkpProofReq = await this.getProofReq(typeOfRequest);
            if (zkpProofReq === null) {
                console.log('Failed to Generate the ZKP Proof. Invalid Proof Request Created.');
                return null;
            }
            console.log("Prover Generates the Proof Request: ", zkpProofReq);

            // Prover (User) Generates the Requested Credentials.
            const requestedCredentials = await this.getRequestedCredentials(typeOfRequest, requestedData);
            if (requestedCredentials === null) {
                console.log('Failed to Generate the ZKP Proof. Invalid Requested Credentials Created.');
                return null;
            }
            console.log("Prover Generates the Requested Credentials: ", requestedCredentials);

            // Prover (User) Generates the Master Secret Name (Cryptographically Secure). 
            const masterSecret = await proverCreateMasterSecret(walletHandle);
            console.log("Prover Generates the Master Secret: ", masterSecret);

            // Prover (User) Generates the ZKP Proof (Cryptographically Secure). 
            const zkpProof = await proverCreateProof(walletHandle, zkpProofReq, requestedCredentials, masterSecret, {}, {}, {});
            console.log("Prover Generates the ZKP Proof: ", zkpProof);
            
            return [zkpProof, zkpProofReq];
        } catch (error) {
            console.error('Failed to Generate the ZKP Proof because of', error);
            return null;
        }   
    } 

    /**
     * Verifier Verifies the ZKP Proof.
     *  
     * @param proof
     * @param proofReq
     * @returns isZKPValid
     */ 
    async verifyZKPProof(zkpProof, zkpProofReq) {
        try {
            const isZKPValid = await verifierVerifyProof(zkpProofReq, zkpProof, {}, {}, {}, {});
            console.log("Successfully Verified ZKP Proof.");
            return isZKPValid;
        } catch (error) {
            console.error('Failed to Verify ZKP Proof because of', error);
            return false;
        }   
    }
}

export default new ZKPController();