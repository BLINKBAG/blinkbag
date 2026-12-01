import { login, therole, assignRole } from "backend/roles-login.web";
import { authentication, currentMember } from "wix-members-frontend";
import wixData from "wix-data";
import wixWindowFrontend from "wix-window-frontend";
import wixLocationFrontend from "wix-location-frontend";
import wixLocation from "wix-location";
import {
  switchAd,
  terminalGroupStatus,
  getGPSInfoSingle,
  deletePlayersPlaylist,
} from "backend/colorlightbackend.web";
import { signupnow, justApproveByEmail } from "backend/signup.web";
import { openLightbox } from "wix-window-frontend";
import { subscribe, unsubscribe } from "wix-realtime-frontend";
import { members } from "wix-members.v2";

// Add your ScreenDashboard page logic below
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
  let dateNow = Date.now();
  let timestampInMs = dateNow - 10000;
  console.log("Stamps:", timestampInMs, dateNow);
  const localDate = new Date(timestampInMs);

  console.log(localDate.toLocaleTimeString()); // Formats the time in the user's local time zone
  console.log(localDate.toLocaleDateString()); // Formats the date in the user's local time zone
  console.log(localDate.toLocaleString());
  $w("#scMap").hide();
  let actives = {};
  let leds = [];
  //Will Add Terminal Group Selector based on City
  terminalGroupStatus("12549", timestampInMs).then((terminals) => {
    console.log(terminals);
    leds = terminals[0].leds;
    actives = terminals[1];
    console.log("Main Item:", leds, actives);
    let obj = [];
    let onoffArr = [];
    $w("#scTotal").text = actives.total.toString();
    for (var e in leds) {
      let last_time = new Date(
        parseInt(leds[e]["_led_latest_report_time"]) * 1000
      ).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
      let last_date = new Date(
        parseInt(leds[e]["_led_latest_report_time"]) * 1000
      ).toLocaleDateString("en-CA");

      console.log("Kadak:", leds[e]["led_name"], last_date, last_time);

      let currdate = new Date().toLocaleDateString("en-CA");
      let currtime = new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
      // Place this code in the page's onReady function

      let onOroff = TimeDiffrencer(currtime, currdate, last_time, last_date);
      console.log("OnOrOff:", onOroff);
      onoffArr.unshift(onOroff);
      var rep_obj = {
        _id: e + Math.floor(Math.random() * 1000) + 1,
        scOnline: onOroff,
        scName: leds[e].led_name,
        offSince: last_date + " " + last_time,
        terminalID: leds[e].led_id,
      };
      obj.unshift(rep_obj);
    }
    $w("#screenViewer").data = obj;
    let onlineCount = onoffArr.filter((status) => status === "online").length;
    let offlineCount = onoffArr.filter((status) => status === "offline").length;
    console.log("OhhK:",onlineCount,offlineCount)
    $w("#scOn").text = onlineCount.toString();
    $w("#scOff").text = offlineCount.toString();
    console.log(terminals[0].leds);
  });
  let terminalStats = [];
  // Set up the onItemReady event handler for the repeater
  $w("#screenViewer").onItemReady(async ($item, itemData, index) => {
    // Access an element within the repeated item, for example, a text element
    $item("#scName").text = itemData.scName;

    if (itemData.scOnline == "offline") {
      $item("#offText").show();
      $item("#offSince").text = itemData.offSince;
      $item("#offSince").style.color = "#fcccca";
      $item("#scOnline").text = itemData.scOnline;
      $item("#scOnline").style.color = "#fcccca";
      $item("#box40").customClassList.add("gradientBackgroundred");
    } else {
      $item("#offText").hide();
      $item("#offSince").text = "Ad Is Running Here";
      $item("#box40").customClassList.add("gradientBackgroundgreen");
      $item("#offSince").style.color = "blue";
      $item("#scOnline").text = itemData.scOnline;
    }
    // Assuming 'title' is a property in your data

    // Optionally, add event handlers to elements within the repeated item

    $item("#scLocation").onClick(async () => {
      console.log("Terminals:", itemData.terminalID);
      let gpsInfo = await getGPSInfoSingle(itemData.terminalID);
      $w("#scMap").postMessage(gpsInfo);
      $w("#scMap").show("zoom");
      console.log(`Button clicked in item at index: ${index}`);
    });
    $item("#statBox").hide();
    $item("#riderInfo").onClick(async () => {
      wixData
        .query("Rider")
        .eq("terminalId", itemData.terminalID)
        .fields("riderName")
        .find()
        .then((result) => {
          console.log("Riders:", result.items[0].riderName);
          let rider = result.items[0].riderName;
          wixLocation.to("/verifyrider/" + rider);
        });
    });

    $item("#activeStats").onClick(async () => {
      const queryResults = await wixData
        .query("TerminalDailyStats")
        .eq("led_id", String(itemData.terminalID))
        .find();

      let stat = queryResults.items[0];
      console.log("Terminal Stat For:", queryResults.items[0]);
      let today = stat.total_active_seconds / 3600;
      let week = stat.currentWeekSeconds / 3600;
      let mnth = stat.currentMonthSeconds / 3600;
      $item("#todayHrs").text = String(today.toFixed(2));
      $item("#monthHrs").text = String(mnth.toFixed(2));
      $item("#weekHrs").text = String(week.toFixed(2));
      $item("#todayDate").text = stat.business_date;
      $item("#statBox").show("flip");
    });
    $item("#closeStats").onClick(() => {
      $item("#statBox").hide("flip");
    });
  });
  $w("#scMap").onMessage((event) => {
    let receivedData = event.data;
    console.log("got it:", receivedData);
    if (receivedData == "close") {
      $w("#scMap").hide();
    }
  });

  function TimeDiffrencer(currtime, currdate, last_time, last_date) {
    // 1. Regex Validation for the specific format

    let timeVal = last_time;
    let dateVal = last_date;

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
      const currentDateObj = parseDateTime(currdate, currtime);
      const lastDateObj = parseDateTime(dateVal, timeVal);

      // 3. Logic: Difference in minutes
      // Formula: $Difference = \frac{Current - Last}{60,000}$
      const diffInMs = currentDateObj - lastDateObj;
      const diffInMins = diffInMs / 60000;
      console.log("DiffMins:", diffInMins);
      if (diffInMins <= 2) {
        return "online";
      } else if (diffInMins > 2) {
        //$w("#scanC").disable()

        return "offline";
      } else {
        // $w("#scanC").enable()
        return "gonow";
      }
    } catch (err) {
      //showMsg("System Error. Please check inputs.", "err");
    }
  }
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
});
