import { Permissions, webMethod } from "wix-web-module";
import { authentication } from "wix-members-backend";
import { triggeredEmails } from "wix-crm-backend";
import { fetch } from "wix-fetch";

import { submissions } from "wix-forms.v2";


import { elevate } from "wix-auth";
// const verifalia=require('verifalia');
export const signupnow = webMethod(
  Permissions.Anyone,
  async (email, password, Name, regT) => {
    const registrationOptions = {
      contactInfo: {
        firstName: Name,
      },
    };
    const registration = await authentication.register(
      email,
      password,
      registrationOptions
    );
    let approve = await doApproval(registration.approvalToken);
    console.log(registration.approvalToken);
    if (approve.approved == true) {
      console.log(
        "Member is now registered with the site and pending approval"
      );

      if (regT == "Company") {
        const emailOptions = {
          variables: {
            name: Name,
            verifyLink: `https://www.blinkbag.com/postregister?token=${registration.approvalToken}`,
          },
        };
        // triggeredEmails.emailMember(
        //     "verifyRegistration",
        //     registration.member._id,
        //     emailOptions,
        // );
        console.log(
          "Confirmation email sent",
          registration.status,
          registration.approvalToken
        );
      } else if (regT == "Drivers") {
        const emailOptions = {
          variables: {
            name: Name,
            verifyLink: `https://www.blinkbag.com/riderpage/${Name}?token=${registration.approvalToken}`,
          },
        };
        // triggeredEmails.emailMember(
        //     "verifyRegistration",
        //     registration.member._id,
        //     emailOptions,
        // );
        console.log(
          "Confirmation email sent",
          registration.status,
          registration.approvalToken
        );
      }

      return [approve, registration.member._id];
    }
  }
);

export const doApproval = webMethod(Permissions.Anyone, async (token) => {
  try {
    const Token = await authentication.approveByToken(token);
    console.log("Member approved");
    return {
      approved: true,
      sessionToken: Token,
    };
  } catch (error) {
    console.log("Member not approved");
    return {
      approved: false,
      reason: error,
    };
  }
});
export const justApproveByEmail = webMethod(Permissions.Anyone, (email) => {
  return authentication
    .approveByEmail(email)
    .then((sessionToken) => {
      return {
        sessionToken: sessionToken,
        approved: true,
      };
    })
    .catch((error) => {
      return {
        approved: false,
        reason: error,
      };
    });
});

import { contacts } from "wix-crm-backend";

export const forwardedAdMail = webMethod(
  Permissions.Admin,
  async (emailToFind, url, client_name) => {
    let contactId;
    const queryResults = await contacts
      .queryContacts()
      .eq("info.emails.email", emailToFind)
      .find();
    const contactsWithEmail = queryResults.items;
    console.log("Heres the Contact:", contactsWithEmail);
    if (contactsWithEmail.length === 1) {
      console.log("Found 1 contact");
      contactId = contactsWithEmail[0]._id;
    } else if (contactsWithEmail.length > 1) {
      console.log("Found more than 1 contact");
      // Handle when more than one contact is found
    } else {
      console.log("No contacts found");
      // Handle when no contacts are found
    }
    try {
      console.log("ContactID:", contactId);
      let emailstatus = await triggeredEmails.emailContact(
        "finalad_appearance",
        contactId,
        {
          variables: {
            client: client_name,
            AdDetails: url,
            SITE_URL: "www.blinkbag.com/adminonly",
          },
        }
      );

      console.log("EmailSent:", emailstatus);
    } catch (error) {
      console.error(error);
      // Handle the error
    }
  }
);
import wixData from "wix-data";
//For Ad Package Notification
export const adPackageEnquiry = webMethod(
  Permissions.SiteMember,
  async (emailToFind, url, client_name) => {
    let contactId;
    const queryResults = await wixData
      .query("blinkAccounting")
      .eq("memname", emailToFind)
      .find();
    const contactsWithEmail = queryResults.items[0].memname;
    console.log("Heres the Contact:", contactsWithEmail);
    if (contactsWithEmail != "") {
      console.log("Found 1 contact", queryResults.items[0].adminName);
      contactId = queryResults.items[0].adminName;
    } else {
      console.log("No contacts found");
      // Handle when no contacts are found
    }
    try {
      console.log("ContactID:", contactId);
      let emailstatus = await triggeredEmails.emailContact(
        "VDkiiIe",
        contactId,
        {
          variables: {
            client: client_name,
            adPkg: url,
            SITE_URL: "www.blinkbag.com/adminonly",
          },
        }
      );

      console.log("EmailSent:", emailstatus);
    } catch (error) {
      console.error(error);
      // Handle the error
    }
  }
);
//For Contact related
export const createOrappendCrm = webMethod(
  Permissions.Admin,
  (emails, name, phn) => {
    const contactInfo = {
      name: {
        first: name,
      },
      emails: [
        {
          email: emails,
        },
        // {
        //   email: "ari.thereyet.appended.email@example.com",
        // },
      ],
      phones: [
        {
          tag: "MOBILE",
          //   countryCode: "+44",
          phone: phn,
          primary: true,
        },
      ],
    };

    return contacts
      .appendOrCreateContact(contactInfo)
      .then((resolvedContact) => {
        return resolvedContact;
      })
      .catch((error) => {
        console.error(error);
      });
  }
);

const elevatedQueryContacts = elevate(contacts.queryContacts);

export const queryContacts = webMethod(Permissions.Anyone, async (email) => {
  try {
    const result = await elevatedQueryContacts()
      .eq("primaryInfo.email", email)
      .find();

    console.log("Back-Result:",result)
    return result;
  } catch (error) {
    console.error(error);
    // Handle the error
  }
});

export const sendBackendEmail = webMethod(
  Permissions.Anyone,
  async (emailId, contactId, variables) => {
    try {
      // Server-side call bypasses the front-end 401 session constraint
      await triggeredEmails.emailContact(emailId, contactId, {
        variables: variables,
      });

      console.log("Lead Got Successfully")
      return { success: true };
    } catch (error) {
      console.error("Failed to send email", error);
      return { success: false, error: error.message };
    }
  }
);

 

async function sendSimpleMessage(email) {
  const apiKey = "d27ad0a2cbcf4661b47e11a2df0ef2f0868ad46b";
  const url = `https://api.hunter.io/v2/email-verifier?email=${encodeURIComponent(email)}&api_key=${apiKey}`;

  // 1. Set up the fetch request
  const fetchPromise = fetch(url, { method: 'GET' });

  // 2. Set up a timeout (e.g., 3000 milliseconds = 3 seconds)
  const timeoutPromise = new Promise((_, reject) => 
    setTimeout(() => reject(new Error("Timeout")), 30000)
  );

  try {
    // 3. Race them! Whichever finishes first wins.
    const response = await Promise.race([fetchPromise, timeoutPromise]);

    if (!response.ok) {
      throw new Error(`Hunter.io API error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("Verification result:", data);
    return data;
    
  } catch (error) {
    console.error("Error or Timeout verifying email:", error.message);
    
    // If it times out or fails, return a safe fallback. 
    // You might want to treat it as "valid" temporarily so the user isn't blocked by a slow API.
    if (error.message === "Timeout") {
        return { data: { status: "timeout" } }; 
    }
    
    return { data: { status: "bad mail" } };
  }
}

export const validationEmail = webMethod(Permissions.Anyone, async (email) => {
  // const verifalia = new VerifaliaRestClient({
  //   username: 'blinknow@blinkbag.com',
  //   password: 'blinkblink7'
  // });
  return await sendSimpleMessage(email)
  // let username = "blinknow@blinkbag.com";
  // let password = "blinkblink7";
  // // Encode credentials for Basic Auth
  // const credentials = Buffer.from(`${username}:${password}`).toString("base64");
  // const apiUrl = "https://api.verifalia.com/v2.4/email-validations";

  // try {
  //   const response = await fetch(apiUrl, {
  //     method: "POST",
  //     headers: {
  //       Authorization: `Basic ${credentials}`,
  //       "Content-Type": "application/json",
  //     },
  //     body: JSON.stringify({
  //       entries: [{ inputData: email }],
  //     }),
  //   });

  //   if (!response.ok) {
  //     throw new Error(`Verifalia API failed with status: ${response.status}`);
  //   }

  //   const data = await response.json();

  //   // Return the classification (e.g., Deliverable, Undeliverable, Risky)
  //   // Adjust the path based on Verifalia's exact response structure if needed
  //   return data;
  // } catch (error) {
  //   console.error("Email verification error:", error);
  //   throw error;
  // }
});


export const contactList = webMethod(
  Permissions.Admin,
  async () => {
    try {

      console.log("Fetching contacts")
      // Query the specific form collection
      const results = await wixData.query("WixForms/3bbdeb67-6fb8-4198-989b-e1c104a20d84")
          .descending("createdDate") // Sorts by newest submissions first
          .find({
            suppressAuth: true 
          });
      console.log("All Leads:",results.items)    
      return results.items; // Return the array of form submissions
  } catch (error) {
      console.error("Error fetching contact list:", error);
      throw new Error("Failed to fetch contact list.");
  }
  }
);

