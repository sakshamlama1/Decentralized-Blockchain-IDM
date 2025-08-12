import mysql from 'mysql2';

/**
 * Creates the Connection with the MySQL Database.
 */ 
export const  connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'password',
    database: 'main'
});

/**
 *  Starts the MySQL Database Connection.
 */ 
connection.connect((err, res) => {
  return new Promise((resolve, reject) => {
    if (err) {
      console.error('Error Connecting to the Database.');
      reject(err);
    } else {
      console.log('Successfully Connected to the Database.');
      resolve(res);
    }
  });
});
  
/**
 * Creates the User Table.
 */ 
export async function createUserTable() {
  return new Promise((resolve, reject) => {
    const query = `CREATE TABLE IF NOT EXISTS user (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(255) UNIQUE NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      age INT NOT NULL,
      retention_time INT NOT NULL,
      role VARCHAR(10) NOT NULL,
      support_request VARCHAR(255),
      feedback VARCHAR(255)
    )`;

    // Runs the SQL Query to Create the User Table.
    connection.query(query, (err, res) => {
      if (err) {
        console.error('Error Creating the User Table');
        reject(err);
      } else {
        console.log('Successfully Created the User Table.');
        resolve(res);
      }
    });
  });
}

/**
 * Creates the Transaction Table.
 */ 
export async function createTransactionTable() {
  return new Promise((resolve, reject) => {
    const query = `CREATE TABLE IF NOT EXISTS transaction (
      id INT AUTO_INCREMENT PRIMARY KEY,
      seqNo INT NOT NULL,
      date_time VARCHAR(25) NOT NULL,
      txn_type VARCHAR(75) NOT NULL,
      user_id INT,
      FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
    )`;

    // Runs the SQL Query to Create the Transaction Table.
    connection.query(query, (err, res) => {
      if (err) {
        console.error('Error Creating the Transaction Table.');
        reject(err);
      } else {
        console.log('Successfully Created the Transaction Table.');
        resolve(res);
      }
    });
  });
}

/**
 * Adds a New User to the User Table.
 * 
 * @param username
 * @param email
 * @param age
 * @param retentionTime
 * @param role
 */ 
export async function addNewUser(username, email, age, retentionTime, role) {
  return new Promise((resolve, reject) => {
    // Check for Missing User Details.
    if (!username || !email || !age || !retentionTime || !role) {
      reject(new Error('Error Adding a New User to the User Table. Missing User Details.'));
      return;
    }

    // Parameterized SQL Query.
    const query = `INSERT INTO main.user (username, email, age, retention_time, role) 
      VALUES (?, ?, ?, ?, ?)`;
    const values = [username, email, age, retentionTime, role];
      
    // Runs the SQL Query to Add a New User to the User Table.
    connection.query(query, values, (err, res) => {
      if (err) {
        console.error('Error Adding a New User to the User Table.');
        reject(err);
      } else {
        console.log('Successfully Added A New User to the User Table.');
        resolve(res);
      }
    });
  });
}

/**
 * Adds a New Transaction to the Transaction Table.
 * 
 * @param seqNo
 * @param dateAndTime
 * @param txnType
 * @param userID
 */ 
export async function addNewTransaction(seqNo, dateAndTime, txnType, userID) {
  return new Promise((resolve, reject) => {
    // Check for Missing Transaction Details.
    if (!seqNo || !dateAndTime || !txnType || !userID) {
      reject(new Error('Error Adding a New Transaction to the Transaction Table. Missing User Details.'));
      return;
    }

    // Parameterized SQL Query.
    const query = `INSERT INTO main.transaction (seqNo, date_time, txn_type, user_id) 
      VALUES (?, ?, ?, ?)`;
    const values = [seqNo, dateAndTime, txnType, userID];
    
    // Runs the SQL Query to Add a New Transaction to the Transaction Table.
    connection.query(query, values, (err, res) => {
      if (err) {
        console.error('Error Adding a New Transaction to the Transaction Table.');
        reject(err);
      } else {
        console.log('Successfully Added A New Transaction to the Transaction Table.');
        resolve(res);
      }
    });
  });
}

/**
 * Updates the User Details in the User Table.
 * 
 * @param userID
 * @param username
 * @param email
 * @param age
 */ 
export async function updateUserDetails(userID, username, email, age) {
  return new Promise((resolve, reject) => {
    // Check for Missing User Details.
    if (!userID || !username || !email || !age) {
      reject(new Error('Error Updating the User Details in the User Table. Missing User Details.'));
      return;
    }

    // Parameterized SQL Query.
    const query = `UPDATE main.user SET username = ?, email = ?, age = ? WHERE id = ?`;
    const values = [username, email, age, userID];
    
    // Runs the SQL Query to Update the User Details in the User Table.
    connection.query(query, values, (err, res) => {
      if (err) {
        console.error('Error Updating the User Details in the User Table.');
        reject(err);
      } else {
        if (res.affectedRows === 0) {
          console.error('Error Updating the User Details in the User Table. Invalid User ID.');
          reject(err);
        } else {
          console.log('Successfully Updated the User Details in the User Table.');
          resolve(res);
        }

      }
    });
  });
}

/**
 * Updates the Retention Time in the User Table.
 * 
 * @param userID
 * @param retentionTime
 */ 
export async function updateRetentionTime(userID, retentionTime) {
  return new Promise((resolve, reject) => {
    // Check for Missing User Details.
    if (!userID || !retentionTime) {
      reject(new Error('Error Updating the Retention Time in the User Table. Missing User Details.'));
      return;
    }

    // Parameterized SQL Query.
    const query = `UPDATE main.user SET retention_time = ? WHERE id = ?`;
    const values = [retentionTime, userID];
    
    // Runs the SQL Query to Update the Retention Time in the User Table.
    connection.query(query, values, (err, res) => {
      if (err) {
        console.error('Error Updating Retention Time in the User Table.');
        reject(err);
      } else {
        if (res.affectedRows === 0) {
          console.error('Error Updating the Retention Time in the User Table. Invalid User ID.');
          reject(err);
        } else {
          console.log('Successfully Updated Retention Time in the User Table.');
          resolve(res);
        }
      }
    });
  });
}

/**
 * Submits the User Support Request to the User Table.
 * 
 * @param userID
 * @param supportRequest
 */ 
export async function submitUserSupportRequest(userID, supportRequest) {
  return new Promise((resolve, reject) => {
    // Check for Missing User Details.
    if (!userID || !supportRequest) {
      reject(new Error('Error Updating the User Support Request in the User Table. Missing User Details.'));
      return;
    }

    // Parameterized SQL Query.
    const query = `UPDATE main.user SET support_request = ? WHERE id = ?`;
    const values = [supportRequest, userID];
    
    // Runs the SQL Query to Submit the User Support Request to the User Table.
    connection.query(query, values, (err, res) => {
      if (err) {
        console.error('Error Submitting the User Support Request to the User Table.');
        reject(err);
      } else {
        if (res.affectedRows === 0) {
          console.error('Error Updating the User Support Request in the User Table. Invalid User ID.');
          reject(err);
        } else {
          console.log('Successfully Submitted the User Support Request to the User Table.');
          resolve(res);
        }
      }
    });
  });
}


/**
 * Submits the User Feedback to the User Table.
 * 
 * @param userID
 * @param feedback
 */ 
export async function submitUserFeedback(userID, feedback) {
  return new Promise((resolve, reject) => {
    // Check for Missing User Details.
    if (!userID || !feedback) {
      reject(new Error('Error Updating the User Support Request in the User Table. Missing User Details.'));
      return;
    }

    // Parameterized SQL Query.
    const query = `UPDATE main.user SET feedback = ? WHERE id = ?`;
    const values = [feedback, userID];
    
    // Runs the SQL Query to Submit the User Feedback to the User Table.
    connection.query(query, values, (err, res) => {
      if (err) {
        console.error('Error Submitting the User Feedback to the User Table.');
        reject(err);
      } else {
        if (res.affectedRows === 0) {
          console.error('Error Updating the User Feedback in the User Table. Invalid User ID.');
          reject(err);
        } else {
          console.log('Successfully Submitted the User Feedback to the User Table.');
          resolve(res);
        }
      }
    });
  });
}

/**
 * Retrieves the User ID from the User Table.
 * 
 * @param username
 */
export async function getUserID(username) {
  return new Promise((resolve, reject) => {
    // Check for Missing Username.
    if (!username) {
      reject(new Error('Error Retrieving the User ID from the User Table. Missing Username.'));
      return;
    }

    // Parameterized SQL Query.
    const query = `SELECT id FROM main.user WHERE username = ?`;
    const values = [username];

    // Runs the SQL Query to Retrieve the User ID from the User Table.
    connection.query(query, values, (err, res) => {
      if (err) {
        console.error('Error Retrieving the User ID from the User Table.');
        reject(err);
      } else {
        if (res.length === 1) {
          console.log('Successfully Retrieved the User ID from the User Table:', res[0]);
          resolve(res[0]['id']);
        } else {
          resolve(null);
        }
      }
    });
  });
}

/**
 * Retrieves the User Information from the User Table.
 * 
 * @param userID
 */
export async function getUserInfo(userID) {
  return new Promise((resolve, reject) => {
    // Check for Missing Username.
    if (!userID) {
      reject(new Error('Error Retrieving the User Information from the User Table. Missing Username.'));
      return;
    }

    // Parameterized SQL Query.
    const query = `SELECT * FROM main.user WHERE id = ?`;
    const values = [userID];

    // Runs the SQL Query to Retrieve the User Information from the User Table.
    connection.query(query, values, (err, res) => {
      if (err) {
        console.error('Error Retrieving the User Information from the User Table.');
        reject(err);
      } else {
        if (res.length === 1) {
          console.log('Successfully Retrieved the User Information from the User Table:', res[0]);
          resolve(res[0]);
        } else {
          resolve(null);
        }
      }
    });
  });
}

/**
 * Retrieves the Transactions Information from the Transaction Table.
 * 
 * @param userID
 */
export async function getTransactionsInfo(userID) {
  return new Promise((resolve, reject) => {
    // Check for Missing User ID.
    if (!userID) {
      reject(new Error('Error Retrieving the Transactions Information from the Transaction Table. Missing User ID.'));
      return;
    }

    // Parameterized SQL Query.
    const query = `SELECT * FROM main.transaction WHERE user_id = ?`;
    const values = [userID];

    // Runs the SQL Query to Retrieve the Transactions Information from the Transaction Table.
    connection.query(query, values, (err, res) => {
      if (err) {
        console.error('Error Retrieving the Transactions Information from the Transaction Table.');
        reject(err);
      } else {
        if (res.length > 0) {
          console.log('Successfully Retrieved the Transactions Information from the Transaction Table:', res);
          resolve(res);
        } else {
          resolve(null);
        }
      }
    });
  });
}

/**
 * Retrieves the Retention Time from the User Table.
 * 
 * @param userID
 */
export async function getRetentionTime(userID) {
  return new Promise((resolve, reject) => {
    // Check for Missing User ID.
    if (!userID) {
      reject(new Error('Error Retrieving the Retention Time from the User Table. Missing User ID.'));
      return;
    }

    // Parameterized SQL Query.
    const query = `SELECT retention_time FROM main.user WHERE id = ?`;
    const values = [userID];

    // Runs the SQL Query to Retrieve the Retention Time from the User Table.
    connection.query(query, values, (err, res) => {
      if (err) {
        console.error('Error Retrieving the Retention Time from the User Table.');
        reject(err);
      } else {
        if (res.length === 1) {
          console.log('Successfully Retrieved the Retention Time from the User Table:', res[0]);
          resolve(res[0]['retention_time']);
        } else {
          resolve(null);
        }
      }
    });
  });
}

/**
 * Deletes a User from the User Table.
 * 
 * @param userID
 */
export async function deleteUserAccount(userID) {
  return new Promise((resolve, reject) => {
    // Check for Missing User ID.
    if (!userID) {
      reject(new Error('Error Deleting User from the User Table. Missing User ID.'));
      return;
    }


    // Parameterized SQL Query.
    const query = `DELETE FROM main.user WHERE id = ?`;
    const values = [userID];

    // Runs the SQL Query to Delete a User from the User Table.
    connection.query(query, values, (err, res) => {
      if (err) {
        console.error('Error Deleting User from the User Table.');
        reject(err);
      } else {
        console.log('Successfully Deleted User from the User Table.');
        resolve(res);
      }
    });
  });
}

/**
 * Deletes a Transaction from the Transaction Table.
 * 
 * @param transactionID
 */
export async function deleteTransaction(transactionID) {
  return new Promise((resolve, reject) => {
    // Check for Missing Transaction ID.
    if (!transactionID) {
      reject(new Error('Error Deleting Transaction from the Transaction Table. Missing Transaction ID.'));
      return;
    }

    // Parameterized SQL Query.
    const query = `DELETE FROM main.transaction WHERE id = ?`;
    const values = [transactionID];

    // Runs the SQL Query to Delete a Transaction from the Transaction Table.
    connection.query(query, values, (err, res) => {
      if (err) {
        console.error('Error Deleting Transaction from the Transaction Table.');
        reject(err);
      } else {
        console.log('Successfully Deleted Transaction from the Transaction Table.');
        resolve(res);
      }
    });
  });
}