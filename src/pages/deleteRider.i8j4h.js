// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction
import { triggeredEmails } from 'wix-crm';
import wixData from "wix-data";
// import { downloadAnything } from 'backend/downloadFile.web'
import { deleteRiderForm, riderFormData } from "backend/riderBackend.web"
// import { cool } from "backend/getcollectionList.web"
import wixLocationFrontend from "wix-location-frontend";
import wixWindowFrontend from "wix-window-frontend";
import { lightbox } from "wix-window-frontend";

$w.onReady(function () {
    const receivedData = lightbox.getContext();
    $w('#deleteSure').onClick(async (event) => {
		let options=$w("#reasons").options
        console.log(options)
		console.log("Received Data:",receivedData)
        console.log("Selected indices:", $w('#reasons').selectedIndices)
        let selLength=$w('#reasons').selectedIndices.length
        if (selLength!= 0) {
            let riderDeleted = await deleteRiderForm(receivedData.formId)
            console.log("RiderFormDeleted:", riderDeleted)
            wixData.remove("Rider", receivedData.rideOpId).then((result) => {
                    console.log("Deleted:", result); // see removed item below
                    // SEND THE DELETE AND RE_APPLY mail to the riders email address along with the link
                })
                .catch((err) => {
                    console.log(err);
                });
            console.log(riderDeleted)
            let reasonsTxt=[]
            for(let i of $w('#reasons').selectedIndices){
               
               console.log(options[i].value)
               reasonsTxt.push("▰ "+options[i].value+".")

            }
            let rtxt=reasonsTxt.join("\n")
            let otherReason=$w("#otherReason").value
            console.log(rtxt)
            triggeredEmails.emailMember('rider_reject', receivedData.memId, {
                variables: {
                    reason_list: rtxt,
                    reason_2:"▰ "+otherReason,
                    SITE_URL: "https://nikkikkc04.wixstudio.com/vertise/rider-registration"
                }
            });
        }
        else{
            // $w("#deleteSure").
        }
    })
});