import wixData from "wix-data";
import { authentication, currentMember } from "wix-members-frontend";
import { contactList } from "backend/signup.web";

import wixLocationFrontend from "wix-location-frontend";
import { codlokon_run } from "backend/codlokon_fetcher.web";
$w.onReady(function () {
    async function Codlokon() {
        let status = await codlokon_run("SET_SERVER:DEFAULT");
          console.log("Codlokon Server Online Status:",status)
          if(status=="503error"){
            wixLocationFrontend.to("/codlokonblinkbagfallbackidnikkisingh11112274872qwe")
          }
        }
      try {
        Codlokon();
    
        
      } catch (err) {}
  contactList().then((result) => {
    console.log("Leads:", result);
    $w("#contactlist").data = result;
  });
  $w("#contactlist").onItemReady(($item, itemData, index) => {
    // Map the fields from your result object to the text elements
    // IMPORTANT: Replace the IDs (e.g., '#emailText') with the actual IDs of the elements in your Wix Editor
    $item("#text34").text = String(new Date(itemData.createdDate)).split(
      "GMT"
    )[0];
    $item("#email").text = itemData.email_5139 || "No Email";
    $item("#phone").text = " " + itemData.phone_4c77 || "No Phone";
    $item("#service").text =
      itemData.requested_service || "No Service Selected";

    // It looks like 'last_name_d97c' is acting as the Firm/Business Name based on your data
    $item("#name").text =
      itemData.first_name_abae + " " + itemData.last_name_d97c ||
      "No Firm Name";

    // 'business_type' is storing the business category
    $item("#firm").text = itemData.business_type || "No Business Type";

    // Optional: If you also want to display the first name
    // $item("#firstNameText").text = itemData.first_name_abae || "N/A";
  });
});
