// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction
import { triggeredEmails } from "wix-crm-frontend";
import { login, therole, assignRole } from "backend/roles-login.web";
import { mediaUrl, myCreateSubmission } from "backend/riderBackend.web";
import { authentication, currentMember } from "wix-members-frontend";
import wixData from "wix-data";
import wixWindowFrontend from "wix-window-frontend";
import wixLocationFrontend from "wix-location-frontend";
import {
  signupnow,
  justApproveByEmail,
  forwardedAdMail,
} from "backend/signup.web";
import { openLightbox } from "wix-window-frontend";
import { contacts } from "wix-crm.v2";
import {
  getResumableAdUploadUrl,
  uploadFile,
  getAdUploadUrl,
  createFolder,
  myFolderList,
  getMyAds,
  deleteFile,
  GetAdFolder,
  myAdVideoUrl,
  fileDownloadUrl,
} from "backend/mediaBackend.web";

$w.onReady(async function () {
  let member = await currentMember.getMember();
  let adchange = "";
  let adtype = "";
  let clients = [];
  let idname = "";
  let clemail = "";
  let aprroveOrreject = "";
  let recentAd = "";
  let thumbnail = "";
  if ($w("#adrepeater").data.length == 0) {
    $w("#noads").show();
  }
  $w("#adrepeater").onItemReady(($item, itemData, index) => {
    // Filter out duplicate items in the repeater data
    const uniqueData = $w("#adrepeater").data.filter(
      (value, idx, self) => idx === self.findIndex((t) => t._id === value._id)
    );
    $w("#adrepeater").data = uniqueData;

    console.log("Filtered Repeater Data:", uniqueData);

    if (uniqueData.length === 0) {
      $item("#box42").hide();
      $w("#noads").show();
    } else {
      $item("#box42").show();
    }
    $item("#bizcode").text = itemData.clientName;
    $item("#email").text = itemData.email;
    $item("#name").text = itemData.bussinessName;

    $w("#noads").hide();
    console.log("Items:", itemData);
    clients.unshift(itemData);
    if (
      itemData.adForRej.status == "Forwarded" ||
      itemData.adForRej.status == "Waiting"
    ) {
      $item("#rebtn").label = "Forwarded";
      $item("#rebtn").disable();
    }
    $item("#rebtn").onClick(async (event) => {
      adchange = itemData.newAdUrl;
      adtype = itemData.newAdType;
      clemail = itemData.email;
      let businessData = await wixData
        .query("BusinessAccounts")
        .eq("bizname", itemData.clientName)
        .find();
      console.log("Bizdata:", businessData.items[0]);
      let displayAdsList = await getMyAds({
        parentFolderId: businessData.items[0].adsfolderId,
      });
      console.log("Displayingggg:", displayAdsList);

      if (displayAdsList.files[0].media.hasOwnProperty("video")) {
        recentAd = displayAdsList.files[0].media.video;
      } else {
        recentAd = displayAdsList.files[0].media.image.image;
      }
      thumbnail = displayAdsList.files[0].thumbnailUrl;
      console.log("Recent Ads:", recentAd, thumbnail);

      $w("#multiadbox")
        .changeState("adbox2")
        .then((newstate) => {
          if (newstate.id == "adbox2") {
            console.log("Data:", $w("#adreviewerdata").getCurrentItem());
            idname = itemData.clientName;
            if (adchange != "-") {
              if (adtype != "static") {
                $w("#adplayer").show();
                $w("#staticad").hide();
                console.log("video Url:", adchange);
                $w("#adplayer").src = adchange;
                $w("#adplayer").play();
              } else {
                $w("#staticad").show();
                $w("#staticad").src = adchange;
                $w("#adplayer").hide();
              }
            }
          }
        });
    });
  });

  $w("#forwardNow").onClick((event) => {
    clients.forEach(async (data) => {
      console.log(data);
      console.log("IDNAME:", idname);
      if (data.clientName == idname) {
        const url =
          "https://www.blinkbag.com/devs?clientname=" + data.clientName;
        await forwardedAdMail(
          "blinkbagdeveloper@blinkbag.com",
          url,
          data.bussinessName
        );
        console.log("After Updating:", data);
        aprroveOrreject = "yes";
        // data.newAdUrl = "-";
        // data.newAdType = "-";
        data.adForRej["fileid"] = data.adOnhold["fileid"];
        data.adForRej["status"] = "Forwarded";
        $w("#forwardNow").disable();
      }

      await wixData.bulkUpdate("adsmanager", [data]);
    });
  });
  $w("#surenot").hide();
  $w("#yes").onClick(() => {
    console.log("Number Of Clients:", clients);
    console.log("Clicked Email:", clemail);
    clients.forEach(async (data) => {
      if (clemail == data.email) {
        console.log(data);
        data.adOnhold["adAvailable"] = "rejected";
        data.adOnhold["fileid"] = "-";
        data.adOnhold["activate"] = "-";
        data.adOnhold["adimage"] = "-";
        data.newAdUrl = "-";
        data.newAdType = "-";
        data.adUploadStartEnd = { uploadDate: "-", reuploadDate: "-" };
        data.newQrAdLink = "-";
        data.newAdDownloadUrl = "-";
        console.log("After Rejecting:", data);
        aprroveOrreject = "no";
        data.adForRej["fileid"] = data.adOnhold["fileid"];
        data.adForRej["status"] = "Rejected";
        $w("#rejectnow").disable();
        console.log("After Filter:", data);
        let delFiles = await deleteFile(recentAd);
        console.log("DelFiles:", delFiles);
        if (data.clientName == idname) {
          console.log("Email client:", data.clientName);
          const url = "https://www.blinkbag.com/onlybiz/" + data.clientName;
          triggeredEmails.emailMember("V3NNsrx", data.memId, {
            variables: {
              adReport: "",
            },
          });
        }

        await wixData.bulkUpdate("adsmanager", [data]);
      }
    });
  });
  $w("#no").onClick(() => {
    $w("#surenot").hide("puff");
  });
  $w("#rejectnow").onClick((event) => {
    $w("#surenot").show("puff");
  });

  $w("#goback").onClick((event) => {
    $w("#multiadbox")
      .changeState("adbox1")
      .then(async () => {
        $w("#adrepeater").data = clients;
      });
  });
});
