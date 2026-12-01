// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction
import wixData from "wix-data";
import { createFolder } from "backend/mediaBackend.web";
import wixWindowFrontend from "wix-window-frontend";
import wixLocationFrontend from "wix-location-frontend";
import {
  createOrappendCrm,
  signupnow,
  validationEmail,
  justApproveByEmail,
} from "backend/signup.web";
import { authentication, currentMember } from "wix-members-frontend";
import { openLightbox } from "wix-window-frontend";
import { subscribe, unsubscribe } from "wix-realtime-frontend";
import { triggeredEmails } from "wix-crm";
import { login, therole, assignRole } from "backend/roles-login.web";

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
  $w("#notAdmin").hide();
  let company = "";
  let emails = "";
  let pass = "";
  let address = "";
  let business_type = "";
  let phone = "";
  let point_1 = "";
  let point_2 = "";
  let point_3 = "";
  let point_4 = "";
  let isfanchisse = "";
  let restro_point = {};
  let distancebox = [];
  let coordinates = [];
  let qrcode = {};
  let role = [];
  let member = {};
  $w("#invalidmail").hide();
  let restro_field = "";
  // $w("#box40").customClassList.add("fluid-gradient")
  if (authentication.loggedIn()) {
    currentMember.getMember().then(async (mem) => {
      member = mem;
      role = await currentMember.getRoles();
      if (role[0].title != "Admin") {
        $w("#signupform").hide();
        $w("#already").show();
      } else {
        $w("#already").hide();
        $w("#signupform").show();
      }
      console.log("ROlIng:", role);
    });
    //console.log("Current role:", role);

    // intializeMember(member._id);
  } else {
    console.log("Not Logged In");
    $w("#already").hide();
    $w("#signupform").show();
    // Click "Run", or Preview your site, to execute your code
    role = [{ title: "bob" }];
  }

  $w("#signupform").onFieldValueChange((data) => {
    console.log("Which field:", data);
    let ownby = data.ownby;
    let company = data.company_name;
    
    if (
      data.latitude != null &&
      data.point_2 != null &&
      data.point_3 != null &&
      data.point_4 != null
    ) {
      coordinates = [
        {
          lat: parseFloat(data.latitude.split(",")[0]),
          lng: parseFloat(data.latitude.split(",")[1]),
        },
        {
          lat: parseFloat(data.point_2.split(",")[0]),
          lng: parseFloat(data.point_2.split(",")[1]),
        },
        {
          lat: parseFloat(data.point_3.split(",")[0]),
          lng: parseFloat(data.point_3.split(",")[1]),
        },
        {
          lat: parseFloat(data.point_4.split(",")[0]),
          lng: parseFloat(data.point_4.split(",")[1]),
        },
      ];
      restro_point = findCenter(coordinates);
      // restro_point = restro_point.lat + ", " + restro_point.lng;
      $w("#signupform").setFieldValues({
        longitude: restro_point.lat + ", " + restro_point.lng,
      });
      console.log("Restro Points:", restro_point);
    } else if (ownby != null) {
      // if(data.biz_code<=0){
      let splittedName = ownby.split(" ");

      console.log("Splitted Names", splittedName);
      if (data.is_restro_have_more_franchise == "Yes we do") {
        if (splittedName.length > 0) {
          let newbizname = "";
          for (var i of splittedName) {
            newbizname += i.charAt(0).toLowerCase();
          }
          console.log(
            company.toLowerCase().trim().split(" ")[0].charAt(0) +
              company.toLowerCase().trim().split(" ")[1].charAt(0)
          );
          newbizname =
            "mb_" +
            newbizname +
            company.toLowerCase().trim().split(" ")[0].charAt(0) +
            company.toLowerCase().trim().split(" ")[1].charAt(0) +
            "^" +
            generateRandomStr(2);
          console.log("NewBizname:", newbizname);
          $w("#signupform").setFieldValues({
            biz_code: newbizname,
          });
        } else {
          let newbizname =
            "mb_" +
            ownby.charAt(0).toLowerCase() +
            company.toLowerCase().trim().split(" ")[0].charAt(0) +
            company.toLowerCase().trim().split(" ")[1].charAt(0) +
            "^" +
            generateRandomStr(2);
          console.log("NewBizname:", newbizname);
          $w("#signupform").setFieldValues({
            biz_code: newbizname,
          });
        }
      } else {
        if (splittedName.length > 0) {
          let newbizname = "";
          for (var i of splittedName) {
            newbizname += i.charAt(0).toLowerCase();
          }

          if (company.trim().includes(" ") == true) {
            newbizname =
              "ob_" +
              newbizname +
              company.toLowerCase().trim().split(" ")[0].charAt(0) +
              company.toLowerCase().trim().split(" ")[1].charAt(0) +
              "^" +
              generateRandomStr(2);
          } else {
            newbizname =
              "ob_" +
              newbizname +
              company.toLowerCase().trim().charAt(0) +
              "^" +
              generateRandomStr(2);
          }

          console.log("NewBizname:", newbizname);
          $w("#signupform").setFieldValues({
            biz_code: newbizname,
          });
        } else {
          let newbizname = "";
          if (company.trim().includes(" ") == true) {
            newbizname =
              "ob_" +
              newbizname +
              company.toLowerCase().trim().split(" ")[0].charAt(0) +
              company.toLowerCase().trim().split(" ")[1].charAt(0) +
              "^" +
              generateRandomStr(2);
          } else {
            newbizname =
              "ob_" +
              newbizname +
              company.toLowerCase().trim().charAt(0) +
              "^" +
              generateRandomStr(2);
          }
          console.log("NewBizname:", newbizname);
          $w("#signupform").setFieldValues({
            biz_code: newbizname,
          });
        }
      }
      //}
    }
    //BIG BUG
    console.log(
      data.is_your_business_type.trim() == "Food&Restaurant",
      data.is_your_business_type == "Food&Restaurant"
    );
    if (
      data.is_your_business_type.trim() == "Food&Restaurant" ||
      data.is_your_business_type == "Food&Restaurant" ||
      data.is_your_business_type.trim().includes("Food&Restaurant")
    ) {
      console.log("Whooo");
      if (role[0].title == "Admin") {
        console.log("Ok Make Restaurant");
      } else {
        console.log("You Cannot Make Restaurant Account");
      }
    }
  });

  function findCenter(coords) {
    if (coords.length === 0) return null;

    let totalLat = 0;
    let totalLng = 0;

    coords.forEach((coord) => {
      totalLat += coord.lat;
      totalLng += coord.lng;
    });

    const centerLat = totalLat / coords.length;
    const centerLng = totalLng / coords.length;

    return { lat: centerLat, lng: centerLng };
  }
  //Distance btw lat n long
  function distance(lat1, lon1, lat2, lon2) {
    // The math module contains a function
    // named toRadians which converts from
    // degrees to rad/ians.
    // console.log("Before lon -lat:", lon1, lon2, lat1, lat2);
    lon1 = (lon1 * Math.PI) / 180;
    lon2 = (lon2 * Math.PI) / 180;
    lat1 = (lat1 * Math.PI) / 180;
    lat2 = (lat2 * Math.PI) / 180;
    // console.log("After lon -lat:", lon1, lon2, lat1, lat2);
    // Haversine formula
    let dlon = lon2 - lon1;
    let dlat = lat2 - lat1;
    // console.log("Haversian:", dlon, dlat);
    let a =
      Math.pow(Math.sin(dlat / 2), 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.pow(Math.sin(dlon / 2), 2);

    let c = 2 * Math.asin(Math.sqrt(a));

    // Radius of earth in kilometers. Use 3956
    // for miles
    let r = 6371;
    // console.log("c * r:", c * r);
    // calculate the result
    return c * r;
  }

  function generateRandomStr(codesize) {
    let length = codesize;
    const characters = "abcdefghijklmnopqrstuvwxyz1234567890";
    let result = "";
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    console.log("Generated Text:", result);
    return result;
  }
  $w("#recheck").onClick(() => {
    $w("#invalidmail").hide("puff");
    $w("#signupform").navigateToStep(1);
  });

  $w("#verified").hide()
  $w("#signupform").onStepNumberChange(async (num) => {
    //we will set this tommorrow
    let fields=$w("#signupform").getFieldValues()
    if(num==2){
      if(fields.email_address!=null){

    
        validationEmail(
          fields.email_address.toLowerCase()
        ).then(async (validation)=>{
          console.log("What the rsponse:",validation);
          if (
            validation.data.status == "valid" ||
            validation.data.status == "accept_all" ||
            validation.data.result == "deliverable"
          ) {

            $w("#verified").show("puff")
           
          } else if (validation == "bad email address") {
            $w("#invalidmail").show("puff");
            $w("#verified").hide()
          } else {
            $w("#verified").hide()
            $w("#invalidmail").show("puff");
          }
  
        })
   
      }
    }
    if (num == 4) {
      
      try {
        console.log("Fields:", fields, fields.biz_code);

        // 1. Get the business type early so we can base our validation on it
        let business_type = fields["is_your_business_type"];
        console.log("DEBUG - Raw business type value:", business_type); // <--- Check your console for this!

        // 2. Bulletproof Ordinary Check
        // We convert it to a string (handles arrays), make it lowercase (handles case issues), and check if it includes the word
        let isOrdinary = false;
        console.log(business_type === "A Company or Startup");

        if (business_type) {
          let bizString = business_type;

          isOrdinary = bizString.includes("A Company or Startup");
        }

        console.log("DEBUG - Is  detected?", isOrdinary);
        // 2. Define the exact keys in the 'fields' object that should ONLY be checked for Food&Restaurant
        // Note: I used the actual keys from your fields object (e.g., 'latitude' instead of 'point_1')
        const foodOnlyFields = [
          "latitude",
          "point_2",
          "point_3",
          "point_4",
          "ownby",
          "qr_code",
          "biz_code",
          "is_restro_have_more_franchise",
          "longitude",
        ];

        let emptyFields = [];

        // Loop through the fields object
        for (const key in fields) {
          // If it's an "Ordinary" business AND the current key is in our food-only list, skip this loop iteration
          if (isOrdinary && foodOnlyFields.includes(key)) {
            continue;
          }

          // Otherwise, proceed with the normal empty check
          if (
            fields[key] === null ||
            fields[key] === undefined ||
            fields[key] === ""
          ) {
            emptyFields.push(key);
          }
        }

        // If there are any empty fields, log them
        if (emptyFields.length > 0) {
          console.log(
            "WARNING: The following fields are empty! Please fill them ASAP before signup:",
            emptyFields.join(", ")
          );
          throw new Error(
            "WARNING: The following fields are empty! Please fill them ASAP before signup:\n" +
              String(emptyFields.join(", "))
          );

          // return; // Uncomment to stop signup
        }
        company = fields.company_name;
        let newbizname = "";

        emails = fields.email_address;
        pass = fields.password;
        address = fields.multi_line_addres;
        business_type = fields["is_your_business_type"];
        phone = fields.phone_928e;
        point_1 = fields.latitude; //Its Point_1
        point_2 = fields.point_2; //Its Point 2
        point_3 = fields.point_3;
        point_4 = fields.point_4;
        let ownby = fields.ownby;
        restro_field = fields.longitude;
        let addressL = address ? address["addressLine"] : "";
        let qrcode = fields.qr_code;

        let folder = "";
        isfanchisse = fields.is_restro_have_more_franchise;
        let logo = fields.logoupload;
        let pin = address ? address["postalCode"] : "";
        let country = address ? address["country"] : "";
        console.log(business_type);
        console.log(business_type == "Food&Restaurant");
        // console.log("Length:",business_type.length, "Food&Restaurant".length);

        if (
          business_type == "Food&Restaurant" ||
          business_type.trim() == "Food&Restaurant"
        ) {
          newbizname = fields.biz_code.replace("_", "").replace("^", "");
          console.log("For Restro:", newbizname);
        } else {
          newbizname = fields.company_name;
          console.log("For Ordinary:", newbizname);
        }
        try {
          console.log(business_type.trim() == "Food&Restaurant");
          console.log(
            "Length again:",
            business_type.length,
            "Food&Restaurant".length
          );
          if (
            business_type == "Food&Restaurant" ||
            business_type.trim() == "Food&Restaurant"
          ) {
            //console.log(role);
            if (qrcode == null) {
              throw new Error(
                "Please Upload Qr Code After downloading it from Link"
              );
            }
            if (role[0].title != "Admin") {
              console.log(role[0].title);
              console.log("Throw Error");
              throw new Error("You Cannot create Restraunts Account");
            }
          }
          console.log("The Data:", company, emails, pass);

          const signup_token = await signupnow(
            emails,
            pass,
            company,
            "Company"
          );
          console.log("Signup Token Here:", signup_token);
          const dataToSend = {
            email: emails,
            name: company,
            token: signup_token.sessionToken,
            // status: signup_token.status,
            approval: signup_token.approvalToken,
          };
          if (role[0].title == "bob") {
            let auth = await authentication.applySessionToken(
              signup_token[0].sessionToken
            );
            console.log("Session Applied:", auth);
          }
          if (role[0].title == "Admin") {
            if (
              business_type == "Food&Restaurant" ||
              business_type.trim() == "Food&Restaurant"
            ) {
              if (isfanchisse == "Yes we do") {
                const createdfolder = await createFolder(
                  company + "_" + ownby.replace(" ", ""),
                  { parentFolderId: "66e0d8ed6994485da4ad7cc0cb27369e" }
                );
                folder = createdfolder.folder._id;
                //Upload url
                console.log("Folder Created", createdfolder);
              } else {
                const createdfolder = await createFolder(company, {
                  parentFolderId: "66e0d8ed6994485da4ad7cc0cb27369e",
                });
                folder = createdfolder.folder._id;
                //Upload url
                console.log("Folder Created", createdfolder);
              }
            } else {
            }
          }
          assignRole(
            "3ce24056-435e-4ded-9f32-8029d722afe2",
            signup_token[1]
          ).then((role) => {
            console.log("Role Assigned");
          });

          if (signup_token[0].approved == true) {
            // var session = await justApproveByEmail(dataToSend.email)

            console.log("Approved");

            // Heres our Insert code for account
            // get country item from somewhere
            let biz_type = business_type;
            let toInsert = {};
            let adsmanager = {};
            if (
              business_type == "Food&Restaurant" ||
              business_type.trim() == "Food&Restaurant"
            ) {
              biz_type = "restro";
              console.log("FolderID:", folder);
              //Center point Algo
              // let restro_point=findCenter(allPoints)
              console.log("Restro points:", restro_point);
              console.log("Coordinate:", coordinates);
              coordinates.forEach((cord) => {
                let dist = distance(
                  cord.lat,
                  cord.lng,
                  restro_point.lat,
                  restro_point.lng
                );
                distancebox.push(dist);
              });
              let ismore = false;

              console.log("Is fanchise:", isfanchisse);
              console.log(isfanchisse == "Yes we do");
              if (isfanchisse == "Yes we do") {
                ismore = true;
                newbizname = newbizname;
              } else {
                newbizname = newbizname;
                ismore = false;
              }
              console.log("Distance Box :", distancebox);
              toInsert = {
                memId: signup_token[1],
                businessName: company,
                bizname: newbizname,
                email: emails,
                ownedBy: fields.ownby,
                ismorebranch: ismore,
                phoneNumber: phone,
                address: addressL,
                pincode: String(pin),
                latitude: restro_point.lat,
                longitude: restro_point.lng,
                country: country,
                business_type: biz_type,
                qrCode: qrcode[0].url,
                logo: logo[0].url,
                adsfolderId: folder,
                locationBox: {
                  point_1: point_1,
                  point_2: point_2,
                  point_3: point_3,
                  point_4: point_4,
                  distlist: distancebox,
                },
              };
            } else {
              biz_type = "ordinary";
              console.log("Comp:", company);
              toInsert = {
                memId: signup_token[1],
                businessName: company,
                email: emails,
                phoneNumber: phone,
                bizname:
                  "opr" + company.toLocaleLowerCase().replace(/\s+/g, ""),
                address: addressL,
                pincode: String(pin),
                logo: logo[0].url,
                adsfolderId: "",
                adChangedTime: [],
                // "latitude": restro_point.split(",")[0].trim(),
                // "longitude": params.restro_point.split(",")[1].trim(),

                country: country,
                business_type: biz_type,
                // "locationBox": {
                //     "point_1": params.point_1,
                //     "point_2": params.point_2,
                //     "point_3": params.point_3,
                //     "point_4": params.point_4
                // }
              };
            }

            adsmanager = {
              memId: signup_token[1],
              clientName: toInsert.bizname,
              bussinessName: company,
              adFolderId: folder,
              phone: phone.toString(),
              geoAd: {
                area: "",
                points: [],
                status: "",
                setDate: "-",
                setOn: "",
                preferLoc: "",
              },
              activeAds: {
                fileid: "-",
                adFileName: "-",
                adimage: "-",
                adAvailable: "-",
                adIdOnCloud: "-",
                adPlaylist: "-",
              },
              adOnhold: {
                adFileName: "-",
                fileid: "-",
                adimage: "-",
                adAvailable: "-",
                adDeleteUrl: "-",
              },
              currentPlanName: "-",
              allAds: [],
              subscriptionType: [],
              subsPurchased: 0,
              adUploadLimit: -1,
              adActivateRequest: {
                fileid: "-",
                adimage: "-",
                adAvailable: "-",
              },
              newAdType: "-",
              newAdUrl: "-",
              subscribed: false,
              activeSince: "-",
              adForRej: { fileid: "-", status: "-" },
              adUploadStartEnd: { uploadDate: "-", reuploadDate: "-" },
              email: emails,
            };

            let visitor = {
              whothefk: toInsert.bizname,
              adAnalytics: {
                qrVisits: "-",
                perOrderAd: "-",
                geoAds: 0,
                lastUpdatedGeoLoc: "-",
                weeklyGeoAdsRecord: [],
              },
              recentScreenTime: {
                time: "-",
                data: {
                  totalPlay: "-",
                  totalMins: "-",
                  currentWeekPlays: 0,
                  currentWeekTime: 0,
                },
              },
              campTrack: {
                id: "campaign_001",
                trackingMonth:
                  new Date().getFullYear() + "-" + new Date().getMonth(),
                history: [],
              },
            };
            await wixData.insert("visitortrack", visitor);
            wixData
              .insert("BusinessAccounts", toInsert)
              .then(async (results) => {
                console.log("Inserted:", results);
                let res = await wixData.insert("adsmanager", adsmanager);
                console.log("AdsManager Inserted:", res);
                let adId = res._id;
                console.log(adId);
                console.log("NewBizName:", newbizname);
                wixData
                  .insertReference(
                    "BusinessAccounts",
                    "adsmanager_client",
                    results._id,
                    adId
                  )
                  .then((result) => {
                    console.log("Referenced Data inserted");
                  });
                if (role[0].title == "Admin") {
                  // var contacts=await createOrappendCrm(emails,name,phone)
                  // console.log("CRMS:",contacts)

                  let mail = await triggeredEmails.emailMember(
                    "client_thankyou",
                    signup_token[1],
                    {
                      variables: {
                        client_name: name,
                        client_mail: emails,
                        client_pass: pass,
                        SITE_URL: "www.blinkbag.com",
                      },
                    }
                  );
                  console.log("Mail sent:" + mail);
                  wixLocationFrontend.to(
                    `/postregister?biz_type=${business_type}&phone=${phone}&email=${emails}&name=${company}&token=${signup_token.sessionToken}&approval=${signup_token[0].approved}`
                  );
                } else {
                  triggeredEmails
                    .emailMember("client_thankyou", member._id, {
                      variables: {
                        client_name: name,
                        client_mail: emails,
                        client_pass: pass,
                        SITE_URL: "www.blinkbag.com",
                      },
                    })
                    .then(() => {
                      console.log("Approved Mail Sent");
                      wixLocationFrontend.to(
                        `/postregister?biz_type=${business_type}&phone=${phone}&email=${emails}&name=${company}&token=${signup_token.sessionToken}&approval=${signup_token[0].approved}`
                      );
                    })
                    .catch((err) => {
                      console.log(
                        "Error:No Email Sent.Unknown And Bad Email" + err
                      );
                    });
                }
              })
              .catch((err) => {
                console.log(err);
              });
          }

          //...

          // console.log(session)
          // console.log(`/postregister?email=${emails}&name=${company}&token=${session}&status=${signup_token.status}&approval=${signup_token.approvalToken}`)
        } catch (err) {
          console.log(err);
          $w("#notAdmin").show("Puff");
          console.log("NO RESTRO Account WITHOUT ADMINS");
        } // console.log("Form submitted successfully!",signup_token);
        // wixWindowFrontend.openLightbox("verify",dataToSend);
      } catch (err) {
        $w("#signupform").navigateToStep(1);
        console.log("Field Error");
        console.error(err);
      }
      
    }
  });
  // Write your Javascript code here using the Velo framework API

  // Print hello world:
  // console.log("Hello world!");

  // Call functions on page elements, e.g.:
  // $w("#button1").label = "Click me!";
});
