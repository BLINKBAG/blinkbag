// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction
import { triggeredEmails } from "wix-crm-frontend";
import { login, therole, assignRole } from "backend/roles-login.web";
import { mediaUrl, myCreateSubmission } from "backend/riderBackend.web";
import { authentication, currentMember } from "wix-members-frontend";
import wixData from "wix-data";
import { deleteFile } from "backend/mediaBackend.web";
import wixWindowFrontend from "wix-window-frontend";
import wixLocationFrontend from "wix-location-frontend";
import {
  getPlaylistList,
  getAdsList,
  deletePlaylistOnBoth,
} from "backend/colorlightbackend.web";
// import { isEmpty } from 'lodash'
import {
  signupnow,
  justApproveByEmail,
  forwardedAdMail,
} from "backend/signup.web";
import { openLightbox } from "wix-window-frontend";
import { contacts } from "wix-crm.v2";
import { to } from "wix-location";
$w.onReady(async function () {
  const role = await therole();
  var _ = require("lodash");
  let aditem = {};
  let adGeoTargetData = [];
  try {
    if (role[0].title == "Admin" && role[0].color == "DARK_BLUE") {
      console.log("WELCOME NICK");
    } else {
      throw "YOU ARE NOT DEVELOPER";
    }

    const query = wixLocationFrontend.query;
    console.log(query.clientname);
    $w("#allForwarded").hide();
    $w("#RejectReason").hide();
    $w("#noqr").show();
    $w("#adlinkqr").hide();
    $w("#videoad").hide();
    $w("#geoTargetMap").hide();
    $w("#staticad").hide();
    $w("#adNotScheduled").hide();
    let adData = null;

    const adPlayTimeList = await getAdsList();
    const playlist = await getPlaylistList();
    console.log("All Mighty PlayList:", playlist);
    let adWaitData = await wixData
      .query("adsmanager")
      .include("client")
      .eq("adForRej.status", "Waiting")
      .find();
    if (query.clientname != null || query.clientname != undefined) {
      console.log("what");
      console.log($w("#optab").tabs[0], $w("#optab").tabs);
      $w("#optab")
        .changeTab($w("#optab").tabs[0].id)
        .then(async (newtab) => {
          let adsmanager = await wixData
            .query("adsmanager")
            .include("client")
            .eq("clientName", query.clientname)
            .find();
          aditem = adsmanager.items[0];
          console.log("Ads:", aditem);
          adDetailsFiller(aditem);
        });
    } else {
      $w("#downloadAd").disable();
    }

    $w("#adwaiting").onClick(async (ev) => {
      $w("#adNotScheduled").show("puff");

      console.log("Scheduled Ads:", adWaitData);
      //AdOnHold AdFilename
      console.log("Playlist Data:", playlist);
      let foundSchAd = [];
      let arr = adWaitData.items;
      if (arr.length != 0) {
        let rep =  [];

        let adfiles = playlist.filter((pl) => {
          for (var t in arr) {
            console.log("Arrre:", arr[t], "PlayList:", pl);
            if (
              pl.title_raw.includes(arr[t].adOnhold.adFileName.split(".")[0])
            ) {
              foundSchAd.push(arr[t]);
              return true;
            }
          }
        });

        console.log("Ad name matched:", adfiles);
        console.log("FoundSchAd:", foundSchAd);
        for (var adf in adfiles) {
          if (adfiles[adf].published_by_schedule != true) {
            let obj = {};
            obj["_id"] = adf + "cl";
            obj["client"] = foundSchAd[adf].bussinessName;
            obj["bizname"] = foundSchAd[adf].clientName;
            obj["published"] = "Not Scheduled But Published ❌";
            obj["filename"] = foundSchAd[adf].adOnhold.adFileName;
            obj["adObj"] = foundSchAd[adf];
            obj["adIdOnCloud"] = adfiles[adf].id;
            obj["scheduled_status"] = "false";
            obj["playlist"] = adfiles[adf].vsn_name;
            obj["geoAd"] = foundSchAd[adf].geoAd.setOn;
            console.log("Objects if Not scheduled:", obj);
            rep.push(obj);
          } else {
            let obj = {};
            obj["_id"] = adf + "cl";
            obj["client"] = foundSchAd[adf].bussinessName;
            obj["bizname"] = foundSchAd[adf].clientName;
            obj["playlist"] = adfiles[adf].vsn_name;
            obj["published"] = "Scheduled & Published ✅";
            obj["filename"] = foundSchAd[adf].adOnhold.adFileName;
            obj["scheduled_status"] = "true";
            obj["adObj"] = foundSchAd[adf];
            obj["adIdOnCloud"] = adfiles[adf].id;
            obj["geoAd"] = foundSchAd[adf].geoAd.setOn;
            console.log("Objects if scheduled:", obj);
            rep.push(obj);
            //Auto Publish Ad Code
          }
          console.log("Waitlist obj:", rep);
          $w("#adWaitList").data = rep;
        }
      } else {
        $w("#adWaitList").data = [
          { _id: "90", client: "No New Ad", bizname: "Biz-Name" },
        ];
      }
    });

    $w("#geoTargetMap").onMessage((ev) => {
      console.log(ev);
      $w("#geoTargetMap").hide("puff");
    });
    $w("#geoLocShow").onClick(() => {
      $w("#geoTargetMap").show("roll");
      let area = aditem.geoAd.area;
      let points = aditem.geoAd.points;

      if (area != "") {
        $w("#geoTargetMap").show("roll");
        $w("#geoTargetMap").postMessage(aditem.geoAd);
        $w("#geoLocShow").style.backgroundColor = "green";
      } else {
        $w("#geoLocShow").label = "No GeoLocation Requested";
        $w("#geoLocShow").disable();
      }
    });
    $w("#adWaitList").onItemReady(async ($item, itemData, index) => {
      $item("#clientname").text = itemData.client;
      $item("#adfilename").text = itemData.filename;
      $item("#confirmGeoSet").hide();
      if (itemData.scheduled_status == "false") {
        $item("#publishStatus").style.color = "red";
        $item("#publishStatus").text = itemData.published;
      } else {
        $item("#publishStatus").style.color = "green";
        $item("#publishStatus").text = itemData.published;
      }

      $item("#AdDetailsWait").onClick((event) => {
        let adObj = itemData.adObj;
        console.log("AdWaiting Clicked");
        $w("#adNotScheduled").hide();
        $w("#downloadAd").enable();
        adDetailsFiller(adObj, itemData.adIdOnCloud);
      });
      $item("#finishPublish").onClick(async (event) => {
        if (itemData.geoAd == "mainboard" || itemData.geoAd == "onuploading") {
          $item("#confirmGeoSet").show("arc");
        } else {
          let adObj = itemData.adObj;

          if (itemData.scheduled_status == "true") {
            adObj.activeAds = {
              activate: itemData.adObj.newAdUrl,
              adAvailable: "activated",
              adType: itemData.adObj.newAdType,
              adimage: itemData.adObj.adOnhold.adimage,
              fileid: itemData.adObj.adOnhold.fileid,
              adFileName: itemData.filename,
              adIdOnCloud: itemData.adIdOnCloud,
              adPlaylistName: itemData.playlist,

              // adfolder: adObj.adOnhold.adfolder,
            };
            let allads = adObj.allAds;
            allads.unshift({
              adType: itemData.adObj.newAdType,
              adimage: itemData.adObj.adOnhold.adimage,
              fileid: itemData.adObj.adOnhold.fileid,
              adFileName: itemData.filename,
              adIdOnCloud: itemData.adIdOnCloud,
              adPlaylistName: itemData.playlist,
              adDeleteUrl: adObj.adOnhold.adDeleteUrl
            });
            adObj.allAds = allads;

            adObj.adForRej = {
              fileid: "-",
              status: "-",
            };
            adObj.adOnhold = {
              adimage: "-",
              adtype: "-",
              adAvailable: "-",
              fileid: "-",
              activate: "-",
              adFileName: "-",
              adDeleteUrl:"-"
            };
            adObj.geoAd.setOn = "developer";
            adObj.newAdDownloadUrl = "-";
            adObj.newQrAdLink = "-";
            adObj.newAdType = "-";
            adObj.newAdUrl = "-";
            console.log("Finalizing Ads:", adObj);
            $w("#adWaitList").hide();

            wixData.bulkUpdate("adsmanager", [adObj]).then(() => {
              console.log("Updated Ads MAnager");
            });
          } else {
            console.log("Not Scheduled Yet!");
          }
        }
      });

      $item("#yesDid").onClick(async()=>{
        let adObj = itemData.adObj;

        if (itemData.scheduled_status == 'true') {
          adObj.activeAds = {
            activate: itemData.adObj.newAdUrl,
            adAvailable: "activated",
            adType: itemData.adObj.newAdType,
            adimage: itemData.adObj.adOnhold.adimage,
            fileid: itemData.adObj.adOnhold.fileid,
            adFileName: itemData.filename,
            adIdOnCloud: itemData.adIdOnCloud,
            adPlaylistName:itemData.playlist,
            
            // adfolder: adObj.adOnhold.adfolder,
          };
          let allads=adObj.allAds
          allads.unshift({
            adType: itemData.adObj.newAdType,
            adimage: itemData.adObj.adOnhold.adimage,
            fileid: itemData.adObj.adOnhold.fileid,
            adFileName: itemData.filename,
            adIdOnCloud: itemData.adIdOnCloud,
            adPlaylistName:itemData.playlist,
            
           
          })
          adObj.allAds=allads

          adObj.adForRej = {
            fileid: "-",
            status: "-",
          };
          adObj.adOnhold = {
            adimage: "-",
            adtype: "-",
            adAvailable: "-",
            fileid: "-",
            activate: "-",
            adFileName: "-",
          };
          adObj.geoAd.setOn="developer"
          adObj.newAdDownloadUrl = "-";
          adObj.newQrAdLink = "-";
          adObj.newAdType = "-";
          adObj.newAdUrl = "-";
          console.log("Finalizing Ads:", adObj);
          $w("#adWaitList").hide();

          wixData.bulkUpdate("adsmanager", [adObj]).then(() => {
            console.log("Updated Ads MAnager");
          });
        } else {
          console.log("Not Scheduled Yet!");
        }
      })

      $item("#notYet").onClick(()=>{
        $item("#confirmGeoSet").hide("arc");
      })
    });

    //Ad logs
    $w("#optab").onChange((ev) => {
      console.log("EvLabel:", ev.target.currentTab.label);

      if (ev.target.currentTab.label == "Ad Logs") {
        let arr = adWaitData.items;
        let obj = [];
        console.log(arr);
        if (arr.length != 0) {
          for (var a in arr) {
            let detected = {};

            let fon = playlist.filter((pl) => {
              console.log(
                "Ad Logs:",
                pl.title_raw,
                arr[a].adOnhold.adFileName,
                arr[a].adOnhold.adFileName.includes(pl.title_raw)
              );
              if (arr[a].adOnhold.adFileName.includes(pl.title_raw) == true) {
                return true;
              } else {
                return false;
              }
            });

            console.log(fon);
            detected["_id"] = a + "ioio" + a;
            if (fon.length != 0) {
              detected["adFileName"] = arr[a].adOnhold.adFileName;
              detected["adPlaylistName"] = fon[0].title_raw; //Will change it to vsn name
              detected["clientName"] = arr[a].bussinessName;
              detected["matching"] = "true";
              if (arr[a].adForRej.status == "Waiting") {
                detected["activated"] = "Waiting";
              } else if (arr[a].adForRej.status == "Rejected") {
                detected["activated"] = "Rejected";
              } else {
                detected["activated"] = "Activated";
              }

              if (fon[0].published_by_schedule == true) {
                detected["scheduled"] = "true";
              } else {
                detected["scheduled"] = "false";
              }
            } else {
              detected["adFileName"] = arr[a].adOnhold.adFileName;
              detected["adPlaylistName"] = "No Playlist Name Found "; //Will change it to vsn name
              detected["clientName"] = arr[a].bussinessName;
              detected["matching"] = "false";
              if (arr[a].adForRej.status == "Waiting") {
                detected["activated"] = "Waiting";
              } else if (arr[a].adForRej.status == "Rejected") {
                detected["activated"] = "Rejected";
              } else {
                detected["activated"] = "Activated";
              }
              detected["scheduled"] = "false";
            }
            console.log("Detected:", detected);
            obj.unshift(detected);
          }
          $w("#adLogsRepeater").data = obj;
        } else {
          console.log("No Ad on Publish Waitlist");
        }
      }
    });

    $w("#adLogsRepeater").onItemReady(($item, itemData, index) => {
      $item("#clientName").text = itemData.clientName;
      $item("#adFileName").text = itemData.adFileName;
      $item("#adPlaylistName").text = itemData.adPlaylistName;
      $item("#activated").text = itemData.activated;
      if (itemData.matching == "true") {
        $item("#matching").text = "✅ FileName Matched";
        $item("#matching").style.color = "green";
      } else {
        $item("#matching").text = "❌ FileName Not Matched";
        $item("#matching").style.color = "red";
      }
      if (itemData.scheduled == "true") {
        $item("#scheduled").text = "✅ Scheduled On Daily Playlist";
        $item("#scheduled").style.color = "green";
      } else {
        $item("#scheduled").text = "❌ Not Scheduled On Daily Playlist";
        $item("#scheduled").style.color = "red";
      }
    });
    $w("#closeWaiting").onClick(async (event) => {
      $w("#adNotScheduled").hide("flip");
    });
    $w("#forwardads").onClick(async (event) => {

      let adData = await wixData
        .query("adsmanager")
        .eq("adForRej.status", "Forwarded")
        .find();
      
      console.log("Forwarded Ads:", adData);

      let arr = adData.items;
      let rep = [];
      let obj = {};
      for (var t in arr) {
        obj["_id"] = t + "cl";
        obj["client"] = arr[t].bussinessName;
        obj["bizname"] = arr[t].clientName;
        console.log("Objects:", obj);
        rep.unshift(obj);
      }
      $w("#forads").data = rep;
    });
    $w("#forads").onItemReady(async ($item, itemData, index) => {
      $item("#client").text = itemData.client;
      $item("#adDetails").onClick(async (event) => {
        let adsmanager = await wixData
          .query("adsmanager")
          .include("client")
          .eq("clientName", itemData.bizname)
          .find();
        $w("#downloadAd").enable();
        $w("#allForwarded").hide();
        aditem = adsmanager.items[0];
        console.log("Ads: forwarded HERE:", aditem);
        adDetailsFiller(aditem);
      });
    });
    $w("#downloadAd").onClick((event) => {
      console.log("DownloadURL:", aditem.newAdDownloadUrl);
      wixLocationFrontend.to(aditem.newAdDownloadUrl);
      console.log("FileName:", aditem.adOnhold.adFileName);
      //Active Ad Code if Screen api Does not support terminal auto activation/scheduling

      // aditem.activeAds = {
      //     adAvailable: "activated",
      //     adimage: aditem.adOnhold.adimage,
      //     activate: aditem.adOnhold.activate,
      //     fileid: aditem.adOnhold.fileid,
      // };
      console.log("New Updated Ads:", aditem);
      // aditem.adOnhold = {
      //     fileid: "-",
      //     activate: "-",
      //     adAvailable: "-",
      //     adimage: "-",
      // };
      aditem.adForRej = { fileid: aditem.adForRej.fileid, status: "Waiting" };
      // aditem.newAdUrl = "-";
      // aditem.newAdType = "-";
      // aditem.newQrAdLink = "-";
      // aditem.newAdDownloadUrl = "-";
      wixData.bulkUpdate("adsmanager", [aditem]).then((results) => {
        console.log("Updated AdManager:", results);
      });
    });

    $w("#rejectFinal").onClick(async (event) => {
      let options = $w("#rejectreasons").options;
      let selLength = $w("#rejectreasons").selectedIndices.length;
      if (selLength != 0) {
        if (adIdOnCloud != 0) {
          if (_.isEmpty(aditem) != true) {
            let deletableAd = playlist.filter((pl) => {
              console.log("PL here:", pl);
              console.log(
                "Deleting ad:",
                pl.title_raw,
                aditem.adOnhold.adFileName.split(".")[0]
              );
              console.log(
                "Found or Not:",
                pl.title_raw.includes(aditem.adOnhold.adFileName.split(".")[0])
              );
              return pl.title_raw.includes(
                aditem.adOnhold.adFileName.split(".")[0]
              );
            });
            console.log("Deleteable:", deletableAd);

            if (deletableAd.length != 0) {
              console.log("Delete Ad Link:", aditem.adOnhold.adDeleteUrl);
              let DelmediaManager = await deleteFile(
                aditem.adOnhold.adDeleteUrl
              );
              console.log("Delete Media Manager:", DelmediaManager);
              aditem.adForRej = {
                fileid: aditem.adOnhold.fileid,
                status: "Rejected",
              };
              
              aditem.adOnhold = {
                adimage: "-",
                adtype: "-",
                adAvailable: "-",
                fileid: "-",
                activate: "-",
                adFileName: "-",
                adDeleteUrl: "-",
              };
              aditem.adUploadStartEnd = {
                uploadDate: "-",
                reuploadDate: "-",
              };

              aditem.newAdDownloadUrl = "-";
              aditem.newQrAdLink = "-";
              aditem.newAdType = "-";
              aditem.newAdUrl = "-";
              aditem.newAdname = "-";

              wixData
                .bulkUpdate("adsmanager", [aditem])
                .then(async (results) => {
                  console.log("Deleted New Ad:", results);
                  console.log("adIdOnCLoud:", adIdOnCloud);
                  await deletePlaylistOnBoth(adIdOnCloud);
                  let reasonsTxt = [];
                  for (let i of $w("#rejectreasons").selectedIndices) {
                    console.log(options[i].value);
                    reasonsTxt.push("❌ " + options[i].value + ".");
                  }
                  let rtxt = reasonsTxt.join("\n");
                  let otherReason = $w("#otherReason").value;
                  console.log(rtxt);
                  triggeredEmails
                    .emailMember("V3NNsrx", aditem.memId, {
                      variables: {
                        adReport: rtxt,
                        other: "❌ " + otherReason,
                        SITE_URL: "https://blinkbag.com/mydashboard",
                      },
                    })
                    .then((res) => {
                      console.log("Rejection Mail Sent", res);
                      wixLocationFrontend.to("/devs");
                    });

                  //Delete Ad Programe code here
                });
            }
          } else {
            console.log("No Ad Items:", aditem);
          }
        }
      }
    });

    $w("#rejectAd").onClick((event) => {
      // let adw=adWaitData.items[0]
      // console.log("Adw:",adw)
      $w("#RejectReason").show("puff");
    });
  } catch (err) {
    console.log("What is Happening SHow Me:", err);
    wixLocationFrontend.to("/");
  }
  let adIdOnCloud = 0;

  function adDetailsFiller(aditems, adid = 0) {
    aditem = aditems;
    console.log("Ad Fillers:", aditem);

    if (adid != 0) {
      adIdOnCloud = adid;
    }
    $w("#subtypetxt").text =
      aditem.subscriptionType[0]["subType"] +
      "_@ " +
      aditem.subscriptionType[0]["subRate"];
    $w("#adnametxt").text = aditem.newAdname;
    $w("#biznametxt").text = aditem.bussinessName;
    $w("#filetypetxt").text = aditem.newAdType;
    $w("#pathtxt").text = aditem.client[0].adsFolderPath;
    if (
      aditem.newQrAdLink == undefined ||
      aditem.newQrAdLink == null ||
      aditem.newQrAdLink == ""
    ) {
      $w("#noqr").show();
      $w("#qrlink").hide();
      $w("#adlinkqr").hide();
    } else {
      $w("#noqr").hide();
      $w("#qrlink").show();
      $w("#adlinkqr").show();
      $w("#qrlink").text = aditem.newQrAdLink;
      $w("#downloadAd").enable();
      $w("#adlinkqr").postMessage({
        fileName: aditem.newAdname,
        qrLink: aditem.newQrAdLink,
        bizname: aditem.clientName,
      });
    }

    $w("#adbiztype").text = aditem.client[0].business_type;
    $w("#adcountry").text = aditem.client[0].country;
    if (aditem.newAdType == "static") {
      $w("#staticad").src = aditem.newAdUrl;
      $w("#staticad").show();
      $w("#videoad").hide();
    } else {
      $w("#videoad").show();
      $w("#staticad").hide();
      $w("#videoad").src = aditem.newAdUrl;
    }
  }
  $w("#activationRep").onItemReady(($item, itemData, index) => {
    console.log(itemData);
    console.log("SPlitt:", itemData.adContent.includes(".mp4"));
    if (itemData.adContent.includes(".mp4")) {
      $item("#advid").show();
      $item("#adtobe").hide();
      $item("#advid").src = itemData.adContent;
    } else {
      $item("#advid").hide();
      $item("#adtobe").show();
      $item("#adtobe").src = itemData.adContent;
    }
    $item("#adcont").hide();

    $item("#bizname").text = itemData.bizname;
    $item("#advid").onMouseIn((event) => {
      $item("#advid").play();
    });
    $item("#advid").onMouseOut((event) => {
      $item("#advid").pause();
    });

    $item("#getad").onClick(async (event) => {
      $item("#adcont").show("roll");
      console.log(
        ($item("#filename").text = itemData.filename),
        ($item("#folderinfo").text = itemData.adfolder)
      );
      $item("#fileid").text = itemData.fileid;
      $item("#filename").text = itemData.filename;
      $item("#folderinfo").text = itemData.adfolder;
      $item("#adDown").onClick(() => {
        console.log("File Id:", itemData.fileid);
        wixData.get("adsmanager", itemData.og_id).then(async (toupdate) => {
          toupdate.activeAds = {
            activate: itemData.adContent,
            adAvailable: "activated",
            adimage: itemData.adimage,
            fileid: itemData.fileid,
            adFileName: itemData.filename,
            adfolder: itemData.adfolder,
            adDeleteUrl:toupdate.adOnhold.adDeleteUrl
          };
          toupdate.activeSince=new Date().toString()
          toupdate.adActivateRequest = {
            adfolder: "-",
            filename: "-",
            fileid: "-",
            activate: "-",
            adAvailable: "-",
            adimage: "-",
          };
          toupdate.adForRej = {
            fileid: "-",
            status: "-",
          };
          toupdate.adOnhold = {
            adimage: "-",
            adtype: "-",
            adAvailable: "-",
            fileid: "-",
            activate: "-",
            adFileName: "-",
          };
        //  let allads=[]
          // if(toupdate.allAds!=undefined){
          //   allads = toupdate.allAds;
          //   allads.unshift({
          //     adType: toupdate.newAdType,
          //     adimage: toupdate.adOnhold.adimage,
          //     fileid: toupdate.adOnhold.fileid,
          //     adFileName: toupdate.adOnhold.adFileName,
          //     adIdOnCloud: adfiles[adf].id,
          //     adPlaylistName: adfiles[adf].vsn_name,
          //     adDeleteUrl:adObj.adOnhold.adDeleteUrl
          //   });
           // adObj.allAds = allads;
  
         // }

          console.log("Updated AdsManager:", toupdate);
          wixData.bulkUpdate("adsmanager", [toupdate]).then((ev) => {
            console.log("AdsMAnager Updated");
          });
        });
      });
      $item("#closeCont").onClick(() => {
        $item("#adcont").hide("roll");
      });

      //Download Ad Code
    });
  });
  let adactives = {};
  $w("#optab").onChange(async (event) => {
    console.log($w("#optab").tabs, event);
    console.log($w("#optab").currentTab);
    if ($w("#optab").currentTab.label == "Ads Activation Request") {
      if (adactives.items == null || adactives.items == undefined) {
        adactives = await wixData
          .query("adsmanager")
          .eq("adActivateRequest.adAvailable", "Within24hours")
          .fields("adActivateRequest", "bussinessName")
          .find();
        let allActives = adactives.items;
        console.log(allActives, adactives);
        let adarray = [];
        for (var e in adactives.items) {
          var obj = {
            _id: e + "434eer",
            og_id: allActives[e]._id,
            adimage: allActives[e].adActivateRequest.adimage,
            bizname: allActives[e].bussinessName,
            fileid: allActives[e].adActivateRequest.fileid,
            adContent: allActives[e].adActivateRequest.activate,
            adfolder: allActives[e].adActivateRequest.adfolder,
            filename: allActives[e].adActivateRequest.filename,
          };
          adarray.push(obj);
        }
        $w("#activationRep").data = adarray;
      }
    } else if ($w("#optab").currentTab.label == "Requested Geo Targets") {
      if (adGeoTargetData.length == 0) {
        let data = await wixData
          .query("adsmanager")
          .hasSome("geoAd.setOn", ["mainboard", "onuploading"])
          .find();
        adGeoTargetData = data.items;
        console.log("Khatam:", adGeoTargetData);
        let arr = [];
        for (var g in adGeoTargetData) {
          let tempObj = adGeoTargetData[g];
          let obj = {
            _id:
              g +
              "9mknfsdj" +
              tempObj.clientName.replace(" ", "").replace("_", ""),
            requestedBy: tempObj.clientName,
            fileName: tempObj.activeAds.adFileName,
            geoPoints: tempObj.geoAd.points,
            areaName: tempObj.geoAd.area,
            geoAds: tempObj.geoAd,
            index: g,
            phase: tempObj.geoAd.setOn,
          };
          arr.unshift(obj);
        }
        console.log("GeoLocs Pending:", arr);
        $w("#geoTargetMainboard").data = arr;
      }
    }
  });
  $w("#geoTargetMainboard").onItemReady(($item, itemData, index) => {
    $item("#requestedBy").text = itemData.requestedBy;
    $item("#fileName").text = itemData.fileName;
    $item("#confirmit").hide();
    $item("#phase").text = itemData.phase;
    if (itemData.phase == "mainboard") {
      $item("#phase").style.color = "#4dc90e";
    } else {
      $item("#phase").style.color = "#0e85c9";
    }
    $item("#seeGeoPoints").onClick(() => {
      let points = itemData.geoPoints;
      let area = itemData.areaName;
      console.log(points, area);
      $w("#geoTargetMap").show("roll");
      $w("#geoTargetMap").postMessage(itemData.geoAds);
    });
    $item("#finalizeGeoLoc").onClick(async (event) => {
      $item("#confirmit").show("arc");
    });
    $item("#no").onClick((event) => {
      $item("#confirmit").hide("arc");
    });
    $item("#yes").onClick(async (event) => {
      adGeoTargetData[itemData.index].geoAd.setOn = "developer";
      let up = await wixData.update(
        "adsmanager",
        adGeoTargetData[itemData.index]
      );
      $w("#box50").hide("glide");
      console.log("finalize:", up);
    });
  });

  $w("#closeDel").onClick((event) => {
    $w("#RejectReason").hide("puff");
  });
  //Ad Logs Code

  $w("#close").onClick((event) => {
    $w("#allForwarded").hide("roll");
  });
});
