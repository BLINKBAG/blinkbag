import wixData from "wix-data";
import { authentication, currentMember } from "wix-members-frontend";
// import { downloadAnything } from 'backend/downloadFile.web'
import { deleteRiderForm, riderFormData } from "backend/riderBackend.web";
// import { cool } from "backend/getcollectionList.web"
import wixLocationFrontend from "wix-location-frontend";
import wixWindowFrontend from "wix-window-frontend";

import wixAnimationsFrontend from "wix-animations-frontend";
import { externalDatabaseConnections } from "wix-data.v2";

$w.onReady(async function () {
  let riderdata = {};
  const data = wixWindowFrontend.lightbox.getContext().data;
  console.log("Data:", data);
  
  // $w("#adtrackrep").customClassList.add("rep");
  $w("#adtrackrep").onItemReady(($item, itemData, index) => {
    console.log("On Item Ready:", itemData);
    $item("#totalads").text = itemData.totalads.toString();
    $item("#adsThisSession").text = itemData.adsThisSession.toString();
    $item("#amountPaid").text = itemData.amountPaid.toString();
    $item("#lastpaydate").text = itemData.lastpaydate.toString();
    $item("#amountRemained").text = itemData.amountRemained.toString();
  });
  for (var e in data.adTrackData) {
    data.adTrackData[e]._id = e + "uiueiwrui";
  }
  riderdata = data.adTrackData;
  console.log("After id:", data.adTrackData);
  $w("#adtrackrep").data = data.adTrackData;

  // $w("#searchby").onKeyPress(async (event) => {
  //   if (riderdata.length == 0) {
  //     riderdata = $w("#adtrackrep").data;
  //   }

  //   console.log(riderdata);
  //   if (event.key == "Enter" || event.key.toLocaleLowerCase() == "enter") {
  //     let fil = $w("#searchby").value.trim();
  //     if (fil == "") {
  //     } else {
  //       // console.log(event,fil)
  //       let finded = riderdata;
  //       console.log("FInded:", finded);
  //       let arrayfinded = finded.items;
  //       let clientRepeater = [];
  //       for (var i in arrayfinded) {
  //         clientRepeater.push({
  //           _id: i + "ioioi" + Math.round(Math.random() * 1000),
  //           memberName: arrayfinded[i].memberName,
  //           _createdDate: arrayfinded[i]._createdDate,
  //           reward: arrayfinded[i].reward,
  //           phone: arrayfinded[i].phone,
  //         });
  //       }
  //       //   clientRepeater.unshift({_id:"i9ioi"+Math.round(Math.random() * 1000), memberName: "Rider Name",
  //       // 	  _createdDate: "Join Date",
  //       // 	  reward:"Reward Earned",
  //       // 	  phone: "Phone Number",});

  //       $w("#adtrackrep").data = clientRepeater;
  //     }
  //   }
  // });
});
