// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction
import wixData from "wix-data";
import { authentication, currentMember } from "wix-members-frontend";
// import { downloadAnything } from 'backend/downloadFile.web'
import { deleteRiderForm, riderFormData } from "backend/riderBackend.web";
// import { cool } from "backend/getcollectionList.web"
import wixLocationFrontend from "wix-location-frontend";
import wixWindowFrontend from "wix-window-frontend";

$w.onReady(function () {
  var path_names = wixLocationFrontend.path;
  // console.log(path_names[0])
  let docs = {};
  let riderData = [];
  let riderobj = {};
  //will remove this
  $w("#warningscreenId").hide();
  wixData
    .query("Rider")
    .eq("riderName", path_names[0])
    .find()
    .then(async (result) => {
      riderobj = result.items[0];
      if (result.items[0].status == "approved") {
        $w("#approveBtn").label = "Approved";
        //  $w("#approveBtn").
        $w("#approveBtn").disable();
      }
      riderData = result.items;
      let submission = await riderFormData(result.items[0].formSubId);

      console.log("Submissions:", submission);
      let subs = submission.submission.submissions;
      let photo = submission.submission.submissions["rider_photo"][0].url;
      docs.photo = photo;
      docs.rider = path_names[0];
      let srcArr = [];
      console.log("KYC:", subs);
      try {
        $w("#propic").src = photo;

        // $w("#kycdoc1").src = subs.kyc[0].url
        // $w("#kycdoc1").clickAction = "expand"
        // docs.kyc_1 = subs.kyc[0].url
        // $w("#kycdoc2").src = subs.kyc_2[0].url
        // $w("#kycdoc2").clickAction = "expand"
        // docs.kyc_2 = subs.kyc_2[0].url
        // $w("#NationalityProof1").src = subs['address_proof'][0].url
        // $w("#NationalityProof1").clickAction = "expand"
        // docs.address_proof_1 = subs['address_proof'][0].url
        // $w("#NationalityProof2").src = subs['address_proof_2'][0].url
        // $w("#NationalityProof2").clickAction = "expand"
        // docs.address_proof_2 = subs['address_proof_2'][0].url
        srcArr = [
          {
            type: "image",
            title: "Address Proof 1",
            src: subs["address_proof"][0].url,
          },
          {
            type: "image",
            description: "Another Address Proof",
            title: "Address Proof 2",
            src: subs["address_proof_2"][0].url,
          },
        ];
      } catch (e) {
        console.log("Error in Docs URLs:", e);
      }

      $w("#docsgallery").items = srcArr;
      $w("#homeadr").text =
        subs.home_address_2.addressLine +
        "," +
        subs.home_address_2.city +
        "," +
        subs.home_address_2.country;
      $w("#postal").text = subs.home_address_2.postalCode;
      $w("#nationality").text = subs.which_country_you_belong_to;
      $w("#nino").text = subs.nino;
      $w("#emergency").text = String(subs.emergency_number);
      $w("#sort").text = subs.sort_code;
      $w("#bankname").text = subs.bank_name;
      $w("#banknum").text = subs.bank_acc;
      console.log(photo);
      $w("#screenName").value = String(riderobj.tg);
      $w("#ScreenId").value = String(riderobj.terminalId);
    });
  $w("#iderror").hide()
  $w("#cl").onClick(()=>{
    $w("#iderror").hide("bounce")
  })
  $w("#approveBtn").onClick(async (event) => {
    // let liCo=await cool()
    // console.log(liCo)

    if (
      parseInt($w("#ScreenId").value) != 0 &&
      $w("#screenName").value != "xyz"
    ) {
      wixWindowFrontend.openLightbox("approveOrnot").then(async (data) => {
        console.log(data);
        let aon = data.accepted;
        if (aon == true) {
          var path_names = wixLocationFrontend.path[0];

          console.log("ApOrNOT:", riderobj);
          const rider = riderobj;
          rider.status = "approved";
          rider.tg = [$w("#screenName").value];
          rider.terminalId = [Number($w("#ScreenId").value)];
          const queryResults = await wixData
            .query("TerminalDailyStats")
            .eq("led_id", $w("#ScreenId").value)
            .find();
          if (queryResults.items.length != 0) {
            let terminalusing = queryResults.items[0];
            // let toUpdate = {
            //     _id: rider._id,
            //     status: "approved"
            // };

            terminalusing.ridername = rider.riderName;
            wixData
              .update("TerminalDailyStats", terminalusing)
              .then((result) => {
                console.log("Terminal Daily Stats Database Updated!", result);
              });
            wixData
              .update("Rider", rider)
              .then((results) => {
                $w("#approveBtn").disable();
                $w("#approveBtn").label = "approved ✅";
                console.log(results); //see item below

                $w("#done").text="Successfully Connected TerminalID"
                $w("#done").style.color="green"
                $w("#done2").text="All Done !"
                $w("#done2").style.color="green"
                $w("#iderror").show("bounce")
            
            })
              .catch((err) => {
                console.log(err);
              });
          }else{
            $w("#iderror").show("bounce")
          } 
        } else {
          console.log("No Checking Again");
        }
      });
    } else {
      $w("#warningscreenId").show("puff");
      $w("#ScreenId").focus();
      $w("#screenName").focus();
    }
    // await riderFormData("Nikki")
  });
  $w("#deleteRider").onClick(async (event) => {
    if (riderData.length != 0) {
      wixWindowFrontend.openLightbox("deleteRider", {
        formId: riderobj.formSubId,
        riderName: path_names[0],
        memId: riderobj.mem_Id,
        rideOpId: riderobj._id,
      });
    }
  });
});
