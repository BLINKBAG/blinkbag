import { login, therole, assignRole } from "backend/roles-login.web";
import { authentication, currentMember } from "wix-members-frontend";
import wixData from "wix-data";
import wixWindowFrontend from "wix-window-frontend";
import wixLocationFrontend from "wix-location-frontend";
import wixLocation from "wix-location";
import { codlokon_run } from "backend/codlokon_fetcher.web";
import { bounce } from "@velo/wix-animation-helpers";

import { switchAd } from "backend/colorlightbackend.web";
import { signupnow, justApproveByEmail } from "backend/signup.web";
import { openLightbox } from "wix-window-frontend";
import { subscribe, unsubscribe } from "wix-realtime-frontend";
import { members } from "wix-members.v2";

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
  // navigator.geolocation.watchPosition
  var path_names = wixLocationFrontend.path;
  var queries = wixLocationFrontend.query;
  console.log("Path:", path_names);
  console.log("Query:", queries);
  $w("#updatingpointtxt").hide()
  const today = new Date();
  const formattedDate = today.toLocaleDateString("en-GB");
  console.log(formattedDate);
  $w("#input1").disable();
  console.log(formattedDate > "27/07/2025");
  let riderdas = $w("#riderScreenOps").getCurrentItem();
  //let result = await wixData.query("Rider").eq("riderName", path_names[0]).find()
  console.log("RiderResult:", riderdas);
  let riders = riderdas;
  var trier;
  $w("#showMsg").hide();
  $w("#screenstatus").hide();
  let tryingcount = 3;
  let visits = {};
  let visitorFor = {};
  let client = {};
  let biz = undefined;
  $w("#pointCont").hide();
  $w("#rewardAnimation").hide();
  $w("#scanningPartner").hide();

  console.log("RiderStatus:",riders.status)
  if (riders.status == "pending") {
    $w("#Adchanger").hide();
    $w("#notApproved").show();
  } else {
    //Rider Approved
    $w("#notApproved").hide();
    $w("#Adchanger").show();
  }
  async function scanningPartner() {
    wixWindowFrontend.getCurrentGeolocation().then(async (loc) => {
      console.log("Rider Location:", loc);

      if (typeof biz == "undefined" || typeof biz == undefined) {
        biz = await wixData
          .query("BusinessAccounts")
          .include("adsmanager_client")
          .ascending("bizname", "business_type")
          .eq("business_type", "restro")
          .find();
        
      }
      for (var i in biz.items) {

        let itsbiz = biz.items[i];
        let locaList = itsbiz.locationBox.distlist;
        console.log("Dist List:", itsbiz.locationBox.distlist);
        let rider_lat = loc.coords.latitude;
        let rider_long = loc.coords.longitude;
        let time = loc.timestamp;
        let resto_lat = itsbiz.latitude;
        let resto_long = itsbiz.longitude;
        let final_dist = distance(rider_lat, rider_long, resto_lat, resto_long);
        console.log("Co-Ords--", rider_lat + "," + rider_long, time);
        console.log("final Distance:", final_dist);
        console.log(
          (final_dist < locaList[0]) +
            "--" +
            (final_dist < locaList[1]) +
            "-" +
            (final_dist < locaList[2]) +
            "--" +
            (final_dist < locaList[3])
        );
        if (
          final_dist < locaList[0] &&
          final_dist < locaList[1] &&
          final_dist < locaList[2] &&
          final_dist < locaList[3]
        ) {
          $w("#scanningPartner").hide("puff");
          console.log("FOund:", itsbiz.businessName);

          bizcodes = itsbiz.bizname;
          client=itsbiz
          locationMatcher(itsbiz);
          break;
        } else{
          client={}
        }
      }
      if(Object.keys(client).length===0){
        {
          $w("#noPartner").show("puff");
          $w("#lotelote").hide();
          $w("#scanningPartner").hide();
          $w("#scanAgain").show();
          console.log("TRY AGAIN NO PARTNER FOUND IN YOUR CURRENT LOCATION");
        }
      }
    });
  }
  $w("#scanAgain").onClick((event) => {
    $w("#lotelote").show();
    $w("#noPartner").hide("puff");
    $w("#scanAgain").hide();
    scanningPartner();
  });
  $w("#scanPartner").onClick(() => {
    $w("#scanAgain").hide();
    $w("#scanningPartner").show("puff");
    $w("#noPartner").hide();
    scanningPartner();
  });

  function distance(lat1, lon1, lat2, lon2) {
    // The math module contains a function
    // named toRadians which converts from
    // degrees to radians.
    console.log("Before lon -lat:", lon1, lon2, lat1, lat2);
    lon1 = (lon1 * Math.PI) / 180;
    lon2 = (lon2 * Math.PI) / 180;
    lat1 = (lat1 * Math.PI) / 180;
    lat2 = (lat2 * Math.PI) / 180;
    // console.log("After lon -lat:", lon1, lon2, lat1, lat2)
    // Haversine formula
    let dlon = lon2 - lon1;
    let dlat = lat2 - lat1;
    // console.log("Haversian:", dlon, dlat)
    let a =
      Math.pow(Math.sin(dlat / 2), 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.pow(Math.sin(dlon / 2), 2);

    let c = 2 * Math.asin(Math.sqrt(a));

    // Radius of earth in kilometers. Use 3956
    // for miles
    let r = 6371;
    // console.log("c * r:", c * r)
    // calculate the result
    return c * r;
  }
  let role = {};
  currentMember.getRoles().then((roles) => {
    console.log("Current role:", roles);
    role = roles;
    if (role[0].title == "BagBearer") {
      let menuItemss = $w("#menu2").menuItems;

      let finalMenu = menuItemss.filter((item) => {
        if (item.label == "Create Account") {
          return false;
        } else {
          return true;
        }
      });
      console.log("Menu Items:", menuItemss);
      console.log("Final menu:", finalMenu);
      $w("#menu2").menuItems = finalMenu;
      scanNapply();
    }
  });

  //  let member = await currentMember.getMember();
  //  console.log(member)
  //  const identifiers={
  //        memberIds: member._id,
  //        groupId: '4f7b07b8-efbe-4fb2-ae5b-0f3d33a233d7'
  //     }
  // const roleName="BagBearer"
  //  await assignRole(identifiers,roleName,member._id)

  // if(params.status=="active"){
  // 	$w("#notApproved").hide()
  // 	console.log("Path Name:",path_names)
  // }
  async function adChanger(role, terminalID, adIdOnCLoud, Playvsn) {
    //Will Use Cloud API for this to change ad and check status
    //Will Check if ad has been changed or not

    let result = await switchAd(role, terminalID, adIdOnCLoud, Playvsn);
    console.log("Result:", result);
    return result;
  }
  $w("#scanC").onClick(async (event) => {
    let bizcode = "";
    if (bizcodes == "") {
      bizcode = $w("#manby").value + $w("#codeA").value + $w("#codeB").value;
    } else {
      bizcode = bizcodes;
    }
    console.log("BizCode Typed:", bizcode);
    if (
      typeof client.items == undefined ||
      typeof client.items == "undefined"
    ) {
      client = await wixData
        .query("BusinessAccounts")
        .eq("bizname", bizcode)
        .include("adsmanager_client")

        .ascending("bizname", "business_type")
        .limit(1)

        .and(
          wixData
            .query("BusinessAccounts")
            .eq("business_type", "restro")
            .include("adsmanager_client")

            .ascending("bizname", "business_type")
            .limit(1)
        )
        .find();
      
      visitorFor = await wixData
        .query("visitortrack")
        .eq("whothefk", client.items[0].bizname)
        .find();
      visits = visitorFor.items[0];
      console.log("Real Client:", client,visits);
    }
    locationMatcher(client);
  });
  async function scanNapply() {
    if (authentication.loggedIn()) {
      //For Testing

      $w("#foundtxt").hide();
      $w("#tryingtxt").hide();
      $w("#scanbtn").disable();
      $w("#adStatusText").hide();
      $w("#adName").hide();
      $w("#scancont").hide();

      console.log(riders,"-----",riders.status)
      if (riders.status == "pending") {
        $w("#Adchanger").hide();
        $w("#notApproved").show();
      } else {
        //Rider Approved
        $w("#notApproved").hide();
        $w("#Adchanger").show();

        if (queries["samapti"] == "manual") {
          let bizcode =
            $w("#manby").value + $w("#codeA").value + $w("#codeB").value;
          console.log("BizCode Typed:", bizcode);
          if (bizcode == "") {
            console.log("Enter the Bizcode Or Scan The QR To Again");
          } else {
            if (
              typeof client.items == undefined ||
              typeof client.items == "undefined"
            ) {
              client = await wixData
                .query("BusinessAccounts")
                .include("adsmanager_client")
                .ascending("bizname", "adsmanager_client", "business_type")
                .eq("bizname", bizcode)
                .limit(1)

                .and(
                  wixData
                    .query("BusinessAccounts")
                    .eq("business_type", "restro")
                    .include("adsmanager_client")

                    .ascending("bizname", "adsmanager_client", "business_type")
                    .limit(1)
                )

                .find();
              console.log("Whos the Client:", client);
              visitorFor = await wixData
              .query("visitortrack")
              .eq("whothefk", client.items[0].bizname)
              .find();
              visits = visitorFor.items[0];
              console.log("Real Visit:", client,visits);
              locationMatcher(client);
             
            }
          }
        } else if (queries["samapti"] == "qrscanned") {
          $w("#itsbusiness").text = queries["biz"];

          if (
            typeof client.items == undefined ||
            typeof client.items == "undefined"
          ) {
            let q1 = wixData
              .query("BusinessAccounts")
              .include("adsmanager_client")
              .ascending("bizname", "adsmanager_client", "business_type")
              .eq("bizname", queries["biz"])

              .limit(1);
            let q2 = wixData
              .query("BusinessAccounts")

              .eq("business_type", "restro")
              .include("adsmanager_client")
              .ascending("bizname", "adsmanager_client", "business_type")
              .limit(1);
            client = await q1.and(q2).find();
            
            // let bizdata = result.items[0]
            visitorFor = await wixData
            .query("visitortrack")
            .eq("whothefk", client.items[0].bizname)
            .find();
            visits = visitorFor.items[0];
            console.log("Real Visitoring:", client,visits);
            locationMatcher(client);
           
           
          }
        }
      }
    } else {
    }
  }

  // ==========================================
  // 1. DATE HELPER FUNCTIONS
  // ==========================================

  function getShiftedBusinessDate(dateInput) {
    const d = new Date(dateInput);

    // Subtract 1 hour from the actual time
    d.setHours(d.getHours() - 1);

    return d;
  }
  function parseLocalDate(dateInput) {
    if (typeof dateInput === "string" && dateInput.includes("-")) {
      const parts = dateInput.split("-");
      if (parts[0].length === 4) {
        // Forces the date to parse exactly at local midnight, ignoring UTC offsets
        return new Date(parts[0], parts[1] - 1, parts[2]);
      }
    }
    return new Date(dateInput);
  }

  /**
   * Calculates the starting MONDAY for any given date.
   * (This forces Sunday to be the END of the week).
   */
  function getStartOfWeek(dateInput) {
    const d = getShiftedBusinessDate(dateInput);

    let dayOfWeek = d.getDay();

    // JS defaults Sunday to 0.
    // We change the math so Monday is 0... and Sunday is 6 (the end).
    let daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

    d.setDate(d.getDate() - daysToSubtract);
    d.setHours(0, 0, 0, 0);

    return d;
  }

  function toStandardDateString(date) {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  function getMonthKey(dateInput) {
    const d = getShiftedBusinessDate(dateInput);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${yyyy}-${mm}`;
  }

  // ==========================================
  // 2. THE RIDER LOGIC (WRITE OPERATION)
  // ==========================================
  function riderUpdatesAd(campaignRecord, increment, actionDateString) {
    const actionMonth = getMonthKey(actionDateString);
    console.log("Camp Month:",campaignRecord)
    if (campaignRecord.trackingMonth !== actionMonth) {
      campaignRecord.history = [];
      campaignRecord.trackingMonth = actionMonth;
    }

    const sundayDate = getStartOfWeek(actionDateString);
    const weekKey = toStandardDateString(sundayDate);

    let existingWeek = campaignRecord.history.find((w) => w.weekOf === weekKey);

    if (existingWeek) {
      existingWeek.totalAds += increment;
    } else {
      campaignRecord.history.push({
        weekOf: weekKey,
        totalAds: increment,
      });
    }

    return campaignRecord;
  }

  async function rewardUpdate(riderID, riderData, bizname) {
    console.log(
      "Reward Updated On:",
      new Date(),
      "_stringify_",
      new Date().toDateString() + "@" + new Date().getTime()
    );
    let rewards = riderData.reward;
    let totads = parseInt(riderData.adChangeTrack["totalads"]);
    let adsThisSession = parseInt(riderData.adChangeTrack["adsThisSession"]);
    //Its Not Fixed We Will change It Later
    let newReward = 0.5 + rewards;
    riderData.reward = newReward;
    let adTracker = {};
    console.log("Rider Reward updated Here:", riderData.reward, newReward);
    console.log("Most :", totads, adsThisSession);
    if (riderData.adChangeTrack["firstTime"] == "-") {
      riderData.adChangeTrack["firstTime"] = new Date()
        .toLocaleDateString("en-GB")
        .replace("/", "-")
        .replace("/", "-");
      riders.adChangeTrack.firstTime = riderData.adChangeTrack["firstTime"];
      riderData.adChangeTrack.totalads = totads + 1;
      riderData.adChangeTrack.adsThisSession = adsThisSession + 1;
    } else {
      riderData.adChangeTrack.totalads = totads + 1;
      riderData.adChangeTrack.adsThisSession = adsThisSession + 1;
    }
    console.log("RidersData:", riderData);
    // riderData.last_updated = new Date().toDateString();
    // // riderData.time=new Date().getTime()

    // if (visits.adAnalytics.perOrderAd == "-") {
    //   visits.adAnalytics.perOrderAd = 0;
    // } else {
    //   visits.adAnalytics.perOrderAd += 1;
    // }
    // let today = new Date().toDateString();
    // if (
    //   visits.adAnalytics.perOrderAdToday.lastUpdated !== today ||
    //   visits.adAnalytics.perOrderAdToday.lastUpdated == "-"
    // ) {
    //   // Reset the data
    //   visits.adAnalytics.perOrderAdToday.perOrderChange = 1; // Reset ads or update as needed
    //   visits.adAnalytics.perOrderAdToday.lastUpdated = today;

    //   // Update the record in the collection
    // } else {
    //   visits.adAnalytics.perOrderAdToday.perOrderChange += 1; // New ads or update as needed
    //   visits.adAnalytics.perOrderAdToday.lastUpdated = today;
    // }

    //Will Add Company Ad Image after getting Bag Tech

    console.log("Updated RiderData:", riderData);
    let options = {
      suppressAuth: true,
      suppressHooks: true,
    };

    var update = await wixData.update("Rider", riderData, options);

    //   let dbRecord = {
    //     id: "campaign_001",
    //     trackingMonth: "2026-03",
    //     history: []
    // };

    //Weekly Ad Concatinate
    console.log("Visitors:",visits,client)
    
    if(Object.keys(visits).length === 0){
      console.log("Visits:",visits)
      visitorFor = await wixData
        .query("visitortrack")
        .eq("whothefk", client.bizname)
        .find();
      visits = visitorFor.items[0];
      console.log("After Getting:",visits)
    }
    let campRecord = riderUpdatesAd(
      visits.campTrack,
      1,
      new Date().toISOString()
    );
    console.log("CampRecord:", campRecord);
    visits.campTrack = campRecord;
    visits.adAnalytics.perOrderAd += 1;
    wixData.update("visitortrack", visits).then((res) => {
      console.log("Visits:", visits);
      console.log("Visitor Track Updated:", res);
      $w("#rewardAnimation").show("puff");
      $w("#scanC").disable();
      $w("#scanbtn").disable();
      $w("#scanPartner").disable();
    });
  }
  $w("#scanbtn").onClick((event) => {
    $w("#screenstatus").scrollTo();
    console.log(wixLocation.url);
    wixLocation.to(wixLocation.url);
  });
  $w("#seePoints").onClick(() => {
    $w("#rewardAnimation").hide();
    pointShow()
    
  });
  $w("#seepointsbtn").onClick(()=>{
    $w("#rewardAnimation").hide();
    pointShow()
    $w("#seepointsbtn").hide()
  })
  function pointShow(){
    
    if (riders.adChangeTrack.firstTime != "-") {
      $w("#lastpay").text = riders.adChangeTrack.lastpaydate;
      $w("#rewardSoFar").text = "£ " + riders.reward;
      $w("#remaining").text = "£ " + riders.adChangeTrack.amountRemained;
      console.log("Showing points",riders)
      $w("#playedSession").text=String(riders.adChangeTrack.adsThisSession)
      $w("#totalPlayed").text=String(riders.adChangeTrack.totalads)
      $w("#fix").text="£ "+String(riders.fixPay)
      //$w("#maintotal").text=String()
     // bounce($w("#riderhappy"), { duration: 1500, pause: false });
    } else {
      $w("#lastpay").text = "No Ad Changed";
      $w("#rewardSoFar").text = "£ 00.00";
      $w("#remaining").text = "£ 00.00";
      $w("#playedSession").text=String(0)
      $w("#totalPlayed").text=String(0)
      $w("#fix").text="£ "+String(riders.fixPay)
    }
    console.log("Khull nA Reee")
    $w("#pointCont").show("puff");
  }
  $w("#closePoints").onClick(() => {
    
    $w("#pointCont").hide("puff");
    $w("#seepointsbtn").show()
    bounce($w("#riderhappy"), { pause: true });
  });

  function parseDateTime(dateStr, timeStr) {
    const [time, modifier] = timeStr.split(" ");
    let [hours, minutes] = time.split(":");

    hours = parseInt(hours, 10);
    minutes = parseInt(minutes, 10);

    if (modifier === "PM" && hours < 12) hours += 12;
    if (modifier === "AM" && hours === 12) hours = 0;

    const date = new Date(dateStr);
    // console.log("Parse:",date,'-----',new Date())
    date.setHours(hours, minutes, 0, 0);
    console.log("Parse:", date, "-----", new Date());
    return date;
  }
  function TimeDiffrencer(currTime, adChangedTime) {
    // 1. Regex Validation for the specific format

    let timeVal = adChangedTime.adchangetime;
    let dateVal = adChangedTime.date;

    console.log(dateVal, timeVal);
    if (dateVal == "-") {
      return "first";
    }
    //const timeRegex = /^(0[1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/;
    // if (!timeRegex.test(timeVal)) {
    //   showMsg("Invalid Time Format. Use HH:MM AM/PM (e.g., 05:08 PM)", "err");
    //   return ;
    // }

    try {
      // 2. Convert both to Date Objects
      const currentDateObj = parseDateTime(currTime.date, currTime.time);
      const lastDateObj = parseDateTime(dateVal, timeVal);

      // 3. Logic: Difference in minutes
      // Formula: $Difference = \frac{Current - Last}{60,000}$
      const diffInMs = currentDateObj - lastDateObj;
      const diffInMins = diffInMs / 60000;
      console.log("DiffMins:", diffInMins);
      if (diffInMins < 0) {
        showMsg(
          "Error: You cannot pick a time earlier than your last entry.",
          "err"
        );
        return "err";
      } else if (diffInMins < 30) {
        $w("#scanC").disable();
        showMsg(
          `Blocked: Only ${Math.floor(
            diffInMins
          )} mins passed Since You Changed Ad For This Client. Please Comeback To The Location after ${
            30 - Math.floor(diffInMins)
          } more mins.`,
          "err"
        );
        return "wait";
      } else {
        $w("#scanC").enable();
        showMsg("Ad Changing In Progress..", "success");
        return "gonow";
      }
    } catch (err) {
      showMsg("System Error. Please check inputs.", "err");
    }
  }
  function showMsg(text, type) {
    $w("#showMsg").show("puff");
    $w("#showMsg").text = text;
    if (type == "err") {
      $w("#showMsg").style.color = "red";
    } else if (type == "success") {
      $w("#showMsg").style.color = "green";
    }
    // msgDiv.className = type;
    // msgDiv.style.display = 'block';
  }
  async function locationMatcher(item) {
    let result = item.items && item.items.length > 0 ? item.items[0] : item;

    console.log("Biz Found:", result);
    if (result !== undefined) {
      let itsbiz = result;
      $w("#itsbusiness").show("puff");
      $w("#itsbusiness").text = itsbiz.businessName + " ✅";
      let currTime = {
        date: new Date().toLocaleDateString("en-CA"),
        time: new Date().toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }),
      };

      let riderWasHere = itsbiz.adChangedTime.filter((at) => {
        if (at.rider == riders.riderName) {
          return true;
        } else {
          return false;
        }
      });
      let adtime = "";

      console.log(riderWasHere);
      if (riderWasHere.length == 0) {
        itsbiz.adChangedTime.unshift({
          rider: riders.riderName,
          adchangetime: "-",
          date: "-",
        });

        console.log("FirstTime:", itsbiz.adChangedTime);
        adtime = "first";
      } else {
        let adchngdata = {
          adchangetime: riderWasHere[0].adchangetime,
          date: riderWasHere[0].date,
        };
        adtime = TimeDiffrencer(currTime, adchngdata);
      }

      if (adtime == "gonow" || adtime == "first") {
        $w("#scancont").show("roll");
        // Loading message Code on Second Line
        let yo = wixWindowFrontend.getCurrentGeolocation().then(async (loc) => {
          console.log("Rider Location:", yo);
          let locaList = itsbiz.locationBox.distlist;
          console.log("Dist List:", itsbiz.locationBox.distlist);
          let rider_lat = loc.coords.latitude;
          let rider_long = loc.coords.longitude;
          let time = loc.timestamp;
          let resto_lat = itsbiz.latitude;
          let resto_long = itsbiz.longitude;
          let final_dist = distance(
            rider_lat,
            rider_long,
            resto_lat,
            resto_long
          );
          console.log("Co-Ords--", rider_lat + "," + rider_long, time);
          console.log("final Distance:", final_dist);
          console.log(
            (final_dist < locaList[0]) +
              "--" +
              (final_dist < locaList[1]) +
              "-" +
              (final_dist < locaList[2]) +
              "--" +
              (final_dist < locaList[3])
          );
          if (
            final_dist < locaList[0] &&
            final_dist < locaList[1] &&
            final_dist < locaList[2] &&
            final_dist < locaList[3]
          ) {
            console.log("Rider Under Restro points");
            $w("#scanning").hide();
            $w("#foundtxt").show("puff");
            console.log("Is it:", $w("#foundtxt").hidden);

            // latlng is Only for testing will remove in production
            $w("#latlng").text = rider_lat + "," + rider_long;
            $w("#scanbtn").label = "Location Matched ✅";
            $w("#screenstatus").scrollTo();

            //Screen Status Code Here

            console.log("ItsBiz:", itsbiz);

            if (
              itsbiz.adsmanager_client[0].activeAds.adAvailable != "-" ||
              itsbiz.adsmanager_client[0].activeAds.adAvailable != "activated"
            ) {
              let programeChanged = await adChanger(
                role[0].title,
                riders.terminalId[0],
                itsbiz.adsmanager_client[0].activeAds.adIdOnCLoud,
                itsbiz.adsmanager_client[0].activeAds.adPlaylistName
              );

              //After Screen Status COde REWARD CODE
              $w("#screenstatus").show("roll");
              console.log("Programe Changing Status:", programeChanged);
              console.log(
                "VSN:",
                itsbiz.adsmanager_client[0].activeAds.adPlaylistName
              );
              $w("#adStatusText").show("puff");
              $w("#adName").show("puff");
              $w("#adName").text = itsbiz.adsmanager_client[0].businessName;
              $w("#adImage").show("puff");
              $w("#adImage").src =
                itsbiz.adsmanager_client[0].activeAds["adimage"];
            } else {
              $w("#adName").show("puff");
              $w("#adName").style.color = "red";
              $w("#adName").text =
                "❌ Sorry System Cannot Find Your Ad.Please Ask The Owner to Upload Ad On platform Using My dashboard Or Subscribe";
            }
            console.log("Before Update Rider:", riders);
            const formattedTime = new Date().toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            });
            console.log("ItsBiz ADTIME Before changed:", itsbiz.adChangedTime);
            for (var i in itsbiz.adChangedTime) {
              if (itsbiz.adChangedTime[i].rider == riders.riderName) {
                itsbiz.adChangedTime[i].adchangetime = formattedTime;
                itsbiz.adChangedTime[i].date = new Date().toLocaleDateString(
                  "en-CA"
                );
              }
            }
            // if (itsbiz.adAnalytics.perOrderAd == "-") {
            //   itsbiz.adAnalytics.perOrderAd = 0;
            //   //itsbiz.adAnalytics.orderTime=formattedTime
            // } else {
            //   itsbiz.adAnalytics.perOrderAd += 1;
            // }

            console.log("ItsBiz ADTIME changed:", itsbiz.adChangedTime);
            let options = {
              suppressAuth: true,
              suppressHooks: true,
            };
          
            wixData.update("BusinessAccounts", itsbiz, options).then((res) => {
              $w("#updatingpointtxt").show("puff")
              rewardUpdate(riders._id, riders, itsbiz.businessName);
              console.log("Ad CHanged Time Updated For:", itsbiz.businessName);
            });
          } else {
            $w("#tryingtxt").show();

            trier = setInterval(() => {
              console.log("OG TryingCounter:", tryingcount);
              console.log("What is the Interval Number ?:", trier);
              if (tryingcount != 0) {
                console.log(`Trying ${tryingcount} time`);
                wixWindowFrontend
                  .getCurrentGeolocation()
                  .then((loc) => {
                    let rider_long = loc.coords.longitude;
                    let time = loc.timestamp;
                    let resto_lat = itsbiz.latitude;
                    let resto_long = itsbiz.longitude;
                    let final_dist = distance(
                      rider_lat,
                      rider_long,
                      resto_lat,
                      resto_long
                    );
                    console.log(
                      "Co-Ords--",
                      rider_lat + "," + rider_long,
                      time
                    );
                    console.log("final Distance:", final_dist);
                    console.log("Trier In Promise", trier);
                    console.log(
                      (final_dist < locaList[0]) +
                        "--" +
                        (final_dist < locaList[1]) +
                        "-" +
                        (final_dist < locaList[2]) +
                        "--" +
                        (final_dist < locaList[3])
                    );
                    if (
                      final_dist < locaList[0] &&
                      final_dist < locaList[1] &&
                      final_dist < locaList[2] &&
                      final_dist < locaList[3]
                    ) {
                      console.log("Rider Under Restro points");
                      $w("#scanning").hide();
                      $w("#foundtxt").show();
                      $w("#foundtxt").text = "FOUND ✅";
                      $w("#foundtxt").style.color = "green";
                      $w("#tryingtxt").hide();
                      // latlng is Only for testing will remove in production
                      $w("#latlng").text = rider_lat + "," + rider_long;
                      $w("#scanbtn").style.backgroundColor = "lightgreen";
                      $w("#scanbtn").label = "Location Matched ✅";
                      clearInterval(trier);
                    } else {
                      console.log("Not Found Again But Trying Again");
                      $w(
                        "#tryingtxt"
                      ).text = `DO NOT CLOSE BROWSER OR PAGE \n Please wait trying to scan your location .\n will try ${tryingcount} more times`;
                      $w("#tryingtxt").style.color = "darkred";

                      // latlng is Only for testing will remove in production
                      $w("#latlng").text = rider_lat + "," + rider_long;
                      // tryingcount-=1
                      // clearInterval(trier)

                      $w("#scanning").hide();
                      $w("#scanbtn").style.backgroundColor = "darkred";
                      $w("#scanbtn").enable();
                      $w("#scanbtn").label = "Try📍Scan Again ";
                      $w("#foundtxt").show();
                      $w("#foundtxt").text = "NOT FOUND";
                      $w("#foundtxt").style.color = "red";
                      // $w("#scanning").text = "Not Found"
                      // $w("#scanning").color = "red"
                      // $w("#tryingtxt").text="Your Location Not Matching Within Restro Area"
                    }
                  })
                  .catch((err) => {
                    $w("#scanbtn").style.backgroundColor = "darkred";
                    $w("#scanbtn").label = "Try📍Scan Again ";
                    $w("#foundtxt").show();
                    $w("#foundtxt").text = "NOT FOUND";
                  });
              } else if (tryingcount == 0) {
                console.log("Trying:", tryingcount);
                // $w("#scanning").hide()

                // $w("#scanbtn").style.backgroundColor="darkred"
                // $w("#scanbtn").enable()
                // $w("#scanbtn").label="Try📍Scan Again "
                // $w("#foundtxt").show()
                // $w("#foundtxt").text="NOT FOUND"
                // $w("#foundtxt").style.color="red"
                // $w("#scanning").text = "Not Found"
                // $w("#scanning").color = "red"
                // $w("#trying").hide()

                // latlng is Only for testing will remove in production
                $w("#latlng").text = rider_lat + "," + rider_long;

                console.log("Intervals matching ?:", trier);
                clearInterval(trier);
              }
              tryingcount -= 1;
            }, 3500);
            console.log("Interval number:", trier);
            // $w("#trying").text
            $w("#latlng").text = rider_lat + "," + rider_long;
          }
        });
      } else {
        console.log("Still Time Remaining")
        $w("#scanningPartner").hide("puff");
      }
    }
  }
  // async function Codlokon() {
  //   let status = await codlokon_run("SET_SERVER:DEFAULT");
  // }
  // try {
  //   Codlokon();
  // } catch (err) {}

  let bizcodes = "";
});
