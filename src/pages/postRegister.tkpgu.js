// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction
import wixData from "wix-data";
import {createFolder} from "backend/mediaBackend.web"
import wixWindowFrontend from "wix-window-frontend";
import { signupnow, justApproveByEmail, doApproval } from "backend/signup.web"
import { authentication, currentMember } from "wix-members-frontend";
import { openLightbox } from "wix-window-frontend";
import { subscribe, unsubscribe } from "wix-realtime-frontend";
import { lightbox } from "@wix/site-window";
import wixLocationFrontend from "wix-location-frontend";
import { triggeredEmails } from 'wix-crm';

$w.onReady(async function () {
    console.log("post register page")
    var params = wixLocationFrontend.query
    const token = wixLocationFrontend.query.token;
    console.log(params)
    const member=await currentMember.getMember()
    if (params.approval == true) {

        console.log("Approved")
        
        // Heres our Insert code for account
        // get country item from somewhere
        let biz_type = ""
        let toInsert = {}
        if (params.biz_type == "An Restaurant Or Food Spot") {
            biz_type = "restro"
            toInsert = {
                "businessName": params.name,
                "email": params.email,
                "phoneNumber": params.phone,
                "address": params.address,
                "pincode": params.pincode,
                "latitude": params.restro_point.split(",")[0].trim(),//Restro point lat
                "longitude": params.restro_point.split(",")[1].trim(),//Restro point long
                "country": params.country,
                "business_type": biz_type,
                "locationBox": {
                    "point_1": params.point_1,
                    "point_2": params.point_2,
                    "point_3": params.point_3,
                    "point_4": params.point_4
                }
            };
        } else {
            biz_type = "ordinary"
            toInsert = {
                "businessName": params.name,
                "email": params.email,
                "phoneNumber": params.phone,
                "address": params.address,
                "pincode": params.pincode,
                "latitude": params.restro_point.split(",")[0].trim(),
                "longitude": params.restro_point.split(",")[1].trim(),
                "country": params.country,
                "business_type": biz_type,
                "locationBox": {
                    "point_1": params.point_1,
                    "point_2": params.point_2,
                    "point_3": params.point_3,
                    "point_4": params.point_4
                }
            };
        }
        
        wixData.insert("BusinessAccounts", toInsert)
            .then(async (results) => {
                console.log(results);
                await triggeredEmails.emailMember('client_thankyou', member._id, {
                    variables: {
                          client_name: params.name,
                          client_mail: params.email,
                          client_pass: params.pass,
                          SITE_URL: ""
                    }
                  }); 
                  console.log("Mail Sent")
            })
            .catch((err) => {
                console.log(err);
            });
        // authentication.applySessionToken(params.token);
        console.log("Member approved & logged in");

    } else {
        console.log("Member not approved");
    }
});