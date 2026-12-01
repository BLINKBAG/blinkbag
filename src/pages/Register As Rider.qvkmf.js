// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction
// import 'country-select'
import { triggeredEmails } from "wix-crm";
import { login, therole, assignRole } from "backend/roles-login.web";
import { mediaUrl, myCreateSubmission } from "backend/riderBackend.web";
import { authentication, currentMember } from "wix-members-frontend";
import wixData from "wix-data";
import wixWindowFrontend from "wix-window-frontend";
import wixLocationFrontend from "wix-location-frontend";
import { signupnow, justApproveByEmail } from "backend/signup.web";
import { openLightbox } from "wix-window-frontend";
import { subscribe, unsubscribe } from "wix-realtime-frontend";
import { local } from "wix-storage-frontend";

import { codlokon_run } from "backend/codlokon_fetcher.web";
$w.onReady(function () {
  async function Codlokon() {
    let status = await codlokon_run("SET_SERVER:DEFAULT");
    console.log("Codlokon Server Online Status:", status);
    if (status == "503error") {
      wixLocationFrontend.to(
        "/codlokonblinkbagfallbackidnikkisingh11112274872qwe"
      );
    }
  }
  try {
    Codlokon();
  } catch (err) {}
  let member;
  $w("#wrongNumber").hide();
  $w("#missing").hide();
  $w("#box43").hide();
  $w("#box46").hide();
  $w("#gobacktoupload").hide();
  $w("#closeThis").onClick(() => {
    $w("#box43").hide("puff");
    $w("#box41").show();
    $w("#riderform").navigateToStep(1);
  });
  if (authentication.loggedIn()) {
    currentMember.getMember(member).then(() => {
      member = member;
      console.log(member);
    });

    // $w('#riderform').setFieldValues({rider_name:member.status})
  } else {
  }
  $w("#riderform").onSubmitFailure((err) => {
    console.log("Submission Failed:", err);
  });
  $w("#closePopup").onClick(() => {
    $w("#riderform").navigateToStep(3);
    $w("#gobacktoupload").hide("arc");
    $w("#riderform").show();
  });
  $w("#gotomissing").onClick(() => {
    $w("#riderform").navigateToStep(1);
    $w("#missing").hide("puff");
  });

  $w("#ReviewFormAgain").onClick(() => {
    $w("#riderform").navigateToStep(1);
    $w("#box43").hide("puff");
  });

  $w("#badnumber").onClick(()=>{
    $w("#riderform").navigateToStep(1);
    $w("#wrongNumber").hide("puff");

  })
  $w("#riderform").onStepNumberChange(async (num) => {
    console.log(num);

    if (num == 4) {
      let fields = $w("#riderform").getFieldValues();
      let emails = fields.email_address;
      let pass = fields.pass;
      let DOB = fields.date_of_birth;
      let phone = fields.number_f491;
      let address = fields.home_address_2;

      if (
        fields.rider_name == null ||
        fields.rider_photo == null ||
        fields.address_proof == null ||
        fields.kyc_doc_type == null ||
        fields.nino == null ||
        fields.address_proof_2 == null ||
        emails == null ||emails.includes("@")==false||
        emails.includes(".com")==false||
        pass == null ||
        DOB == null ||
        address == null
      ) {
        console.log(fields);
        console.log("Lawde Lag Gye");

        $w("#gobacktoupload").show("arc");
        $w("#riderform").hide();
        // wixWindowFrontend.openLightbox("gobacktoupload").then((msg) => {

        // });
      }
    }
    if (num == 5) {
      let fields = $w("#riderform").getFieldValues();
      // await mediaUrl()

      let trimname = fields.rider_name
        .trim()
        .replaceAll(/ /g, "")
        .toLowerCase();

      console.log("trimmed Name:", trimname);
      let emails = fields.email_address;
      let pass = fields.pass;
      let DOB = fields.date_of_birth;
      let phone = fields.number_f491;
      let address = fields.home_address_2;
      let bankac = fields.bank_acc;
      let sortcode = fields.sort_code;
      let reward = 0;
      let fixPay = 0; //will change it later
      let status = "pending";
      let updatedOn = new Date().toDateString();
      console.log("Date:", updatedOn);
      console.log("Fields", fields);
      console.log("Address:", address);

      if (
        bankac == null ||
        sortcode == null ||
        fields.bank_name == null ||
        address == null
      ) {
        console.log(fields);
        console.log("Lawde Lag Gye");

        $w("#gobacktoupload").show("arc");
        $w("#riderform").hide();
        // wixWindowFrontend.openLightbox("gobacktoupload").then((msg) => {

        // });
      } else {

        console.log("Phone Leng:",phone.length)
        if (phone.length >= 12 || phone.length < 9 ||
          fields.emergency_number.length>=12||fields.emergency_number.length<9
        ) {
          $w("#wrongNumber").show("puff");
        } else {

          console.log("Now Get Ready riders!!")
          let submission = {
            formId: "a4bc2579-5827-4902-b92c-6f381fb10c9a",

            submissions: {
              rider_name: fields.rider_name,
              email_address: emails,
              number_f491: phone,
              date_of_birth: DOB,
              home_address_2: address,
              pass: pass,
              bank_acc: bankac,
              sort_code: sortcode,
              nino: fields.nino,
              tc1: fields.tc1,
              tc1_1: fields.tc1_1,
              which_country_you_belong_to: fields.which_country_you_belong_to,
              rider_photo: fields.rider_photo,
              bank_name: fields.bank_name,
              kyc_doc_type: fields.kyc_doc_type,
              address_proof: fields.address_proof,
              address_proof_2: fields.address_proof_2,
              emergency_number: fields.emergency_number,
            },
          };

          console.log("Submissions :", submission);
          try {
            let toInsert = {};

            try {
              console.log("Not Logged");

              signupnow(emails, pass, fields.rider_name, "Drivers")
                .then(async (signup_token) => {
                  let session = await authentication.applySessionToken(
                    signup_token[0].sessionToken
                  );

                  let subs = await myCreateSubmission(submission);
                  console.log("Submitted!!-", subs);
                  console.log(signup_token);
                  console.log("Session Applied!!");
                  if (authentication.loggedIn()) {
                    console.log("Logged In");
                    let member = signup_token[1];
                    // let member = await currentMember.getMember();
                    console.log(member);
                    if (status == "pending") {
                      console.log("SubmisionID:", subs.submission._id);
                      toInsert = {
                        memberName: fields.rider_name,
                        mem_Id: member,
                        formSubId: subs.submission._id,
                        riderName: trimname.toLowerCase(),
                        email: emails,
                        phone: String(phone),
                        riderAddress: address,
                        reward: reward,
                        DOB: DOB,
                        pass: pass,
                        status: status,
                        bank_ac: bankac,
                        sortcode: sortcode,
                        terminalId: [],
                        tg: [],
                        fixPay: fixPay,
                        adChangeTrack: {
                          lastpaydate: "-",
                          totalads: 0,
                          firstTime: "-",
                          adsThisSession: 0,
                          amountPaid: "-",
                        },
                        adTrackData: [],
                        adChangeTime: [],
                      };
                    }
                    const identifiers = {
                      memberIds: member,
                      groupId: "4f7b07b8-efbe-4fb2-ae5b-0f3d33a233d7",
                    };
                    const roleName = "BagBearer";
                    assignRole(
                      "4f7b07b8-efbe-4fb2-ae5b-0f3d33a233d7",
                      member
                    ).then(() => {
                      console.log("Role Assigned");
                    });

                    wixData
                      .insert("Rider", toInsert)
                      .then((results) => {
                        // login(emails, pass).then((results) => {

                        // })
                        console.log("Insert Into Rider:", toInsert.riderName);

                        local.setItem("biscuit", emails);
                        local.setItem("chocolava", pass);
                        local.setItem("toaster", toInsert.riderName);

                        // console.log("Local Item:", local.getItem("biscuit"), local.getItem("toaster"))

                        //...
                      })
                      .then(() => {
                        triggeredEmails
                          .emailMember("pending_rider", member, {
                            variables: {
                              rider_name: fields.rider_name,
                              //rider_url:`www.blinkbag.com/vertise/riderpage/${trimname}`,
                              rider_url: `https://www.blinkbag.com/riderpage/${trimname}?yatri=rider`,
                              rider_email: emails,
                              rider_pass: pass,
                              SITE_URL: "www.blinkbag.com",
                            },
                          })
                          .then(() => {
                            console.log("EmailSent for Rider verification");
                          });
                        // console.log("Redirecting towards Riderpage:", trimname)
                        wixLocationFrontend.to(
                          `/riderpage/` + trimname + "?yatri=rider"
                        );
                        // console.log(member) //see item below
                      })
                      .catch((err) => {
                        console.log(err);
                        $w("#box46").show("puff");
                        console.log("Network Issue");
                      })
                      .finally(() => {
                        console.log("FinalllYYY!!");
                        wixLocationFrontend.to("www.blinkbag.com/?yatri=rider");
                        // const roleName = "BagBearer"
                        // await assignRole("4f7b07b8-efbe-4fb2-ae5b-0f3d33a233d7", member._id)
                        // console.log("Role Assigned")
                      });
                  }
                })
                .catch((err) => {
                  console.log(err);
                  $w("#box43").show("puff");
                });

              // const dataToSend = {
              //     email: emails,
              //     name: trimname,
              //     token: signup_token.sessionToken,
              //     // status:signup_token.status,
              //     approval: signup_token.approved
              // };
              //const session=await justApproveByEmail(dataToSend.email)
              // console.log("Session:",session.sessionToken)
            } catch (err) {
              console.log(err);
              $w("#box43").show("puff");
              $w("#box41").hide();
            }
          } catch (err) {
            console.log("Form Error:", err);
            wixWindowFrontend.openLightbox("checkformerr").then((msg) => {
              $w("#riderform").navigateToStep(msg.page);
            });
          }
        }
      }
    }
  });

  $w("#backtoform").onClick(() => {
    $w("#riderform").navigateToStep(1);
    $w("#box46").hide("puff");
  });
});

// Get the file details from the event

// Get the download URL for the image

// Insert the image URL into the collection
//   wixData.insert('myCollection', {
//     imageUrl: downloadURL,
//     // Other fields...
//   })
