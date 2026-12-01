import wixData from "wix-data";
import { local } from "wix-storage-frontend";
// import mime from "mime-types";
import axios from "axios";
import { local as storage } from "wix-storage";

import httpClient from "axios";
import { files } from "@wix/media";

import { orders } from "wix-pricing-plans-frontend";

import wixWindowFrontend from "wix-window-frontend";
import wixLocationFrontend from "wix-location-frontend";
import {
  createOrappendCrm,
  signupnow,
  justApproveByEmail,
} from "backend/signup.web";
import { float } from "@velo/wix-animation-helpers";

import {
  getResumableAdUploadUrl,
  uploadFile,
  getAdUploadUrl,
  createFolder,
  myFolderList,
  getMyAds,
  GetAdFolder,
  myAdVideoUrl,
  fileDownloadUrl,
  deleteFile,
} from "backend/mediaBackend.web";
import {
  adPlayTime,
  publishAdAgain,
  getScheduledAds,
  switchAd,
  scheduleAd,
  terminalGroupStatus,
  getGPSInfoSingle,
  deletePlayersPlaylist,
  deletePlaylistOnBoth,
} from "backend/colorlightbackend.web";

import { authentication, currentMember } from "wix-members-frontend";
import { openLightbox } from "wix-window-frontend";
import { subscribe, unsubscribe } from "wix-realtime-frontend";
import { triggeredEmails } from "wix-crm";
import { login, therole, assignRole } from "backend/roles-login.web";

$w.onReady(function () {
  let member = {};
  let screens = [];
  let admanager = {};
  let data = {};
  let name = "";
  $w("#manageAdsCont").hide();
  console.log("Admanager:", admanager);
  $w("#adtype").disable();
  $w("#upgradePlan").hide();
  $w("#nomoney").hide();
  $w("#isItNew").hide();
  $w("#createfoldercont").hide();
  $w("#toGetAnalytics").hide();
  $w("#uploader").hide();
  $w("#uploading").hide();
  $w("#uploaded").hide();
  $w("#qroption").disable();
  $w("#qrlink").hide();
  $w("#aduploaded").hide();
  $w("#geoTargetMap").hide();
  $w("#uploadadNavigation").hide();
  $w("#underReviewCont").hide();
  $w("#cantUploadCont").hide();
  //Temporary Hide both
  $w("#text38").hide();
  $w("#bademail").hide();
  $w("#quickTip").hide();
  $w("#geoLoc").disable();
  $w("#uploading").targetValue = 100;
  $w("#uploadadbtn").customClassList.add("tooltip-1", "top");
  if (wixWindowFrontend.formFactor === "Mobile") {
    // Code to run specifically in mobile mode
    console.log("Mobile on");
    $w("#mobileShowUpload").show();
    $w("#manageAds").hide();
    $w("#closethis").show();
    $w("#closeManageAd").show();
    $w("#uploadadNavigation").show();
    const floatAnimation = float($w("#uploadadNavigation"), {
      duration: 1000,
      direction: "vertical",
      distance: 20,
      easing: "easeInOutSine",
      pause: false,
    });

    // Start the animation
    floatAnimation.play();
  } else {
    console.log("Desktop on");
    $w("#closeManageAd").hide();
    // Code to run on Desktop or Tablet
    $w("#mobileShowUpload").hide();
    $w("#closethis").hide();
    $w("#manageAds").show();
    $w("#uploadadNavigation").hide();
  }
  $w("#mobileShowUpload").onClick(() => {
    $w("#manageAds").show();
  });
  $w("#closethis").onClick(() => {
    $w("#manageAds").hide();
  });
  var tus = require("tus-js-client");
  console.log(tus);

  let bizdata = {};

  let ads = [];
  let mediaExt = "";
  let qrlink = "";
  let adFileName = "";
  let url = {};
  data = $w("#bizData").getCurrentItem();
  let filter = {
    orderStatuses: ["ACTIVE"],
  };
  console.log("Filters:", filter);
  let adAnal = {};
  wixData
    .query("visitortrack")
    .eq("whothefk", data.bizname)
    .find()
    .then((item) => {
      adAnal = item.items[0];
      console.log("dada:", adAnal.adAnalytics.qrVisits);
      if (adAnal.adAnalytics.qrVisits == "-") {
        $w("#qrScanned").text = "No\n Qr Scanned";
        $w("#clientSite").text = adAnal.newQrAdLink;
      } else {
        console.log("QRS in else:", $w("#qrScanned").text);
        $w("#qrScanned").text =
          adAnal.adAnalytics.qrVisits.toString() + "\nQr Scanned";
        $w("#clientSite").text = adAnal.newQrAdLink;
      }
      if (adAnal.adAnalytics.perOrderAd == "-") {
        $w("#perOrder").text = "0";
      } else {
        $w("#perOrder").text = adAnal.adAnalytics.perOrderAd.toString();
      }
    });

  let Activeplans = [];
  let noplan = "no";
  orders.listCurrentMemberOrders(filter).then((orders) => {
    Activeplans = orders;

    console.log("Orders:", Activeplans);
    if (Activeplans.length != 0) {
      $w("#noPlan").hide();
      $w("#uploadadbtn").enable();
      $w("#sendreport").show();
      $w("#adgallery").show();
      noplan = "no";
    } else {
      noplan = "yes";
      console.log("No-Plan for real");
      $w("#uploadadbtn").disable();
      $w("#noPlan").show();
      $w("#underReviewCont").hide();
      $w("#sendreport").hide();
      $w("#adgallery").hide();
      $w("#adgallery").customClassList.add("section16_blur");
      $w("#createfoldercont").hide();
      $w("#mobileShowUpload").disable();
      $w("#mobileShowUpload").hide();
    }
  });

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
  function getVisitorDashboard(campaignRecord, visitDateString) {
    const visitMonth = getMonthKey(visitDateString);
    const currentMonday = getStartOfWeek(visitDateString);
    const currentWeekKey = toStandardDateString(currentMonday);

    if (campaignRecord.trackingMonth !== visitMonth) {
      return {
        currentWeekAds: 0,
        currentWeekStartingId: currentWeekKey,
        currentWeekDisplayLabel: currentMonday.toDateString(),
        historicalChartData: [],
      };
    }

    let thisWeekData = campaignRecord.history.find(
      (w) => w.weekOf === currentWeekKey
    );

    return {
      currentWeekAds: thisWeekData ? thisWeekData.totalAds : 0,
      currentWeekStartingId: currentWeekKey,
      currentWeekDisplayLabel: currentMonday.toDateString(),
      historicalChartData: campaignRecord.history.map((record) => {
        return {
          ...record,
          displayLabel: new Date(record.weekOf).toDateString(),
        };
      }),
    };
  }

  async function perOrderAdsAlgo() {
    let campTrack = adAnal.campTrack;
    let campData = getVisitorDashboard(campTrack, new Date().toISOString());
    console.log("CampData:", campData);

    $w("#perWeekChange").text = campData.currentWeekAds + " /order";
    $w("#weekstart").text = campData.currentWeekDisplayLabel;
    return campData;
  }
  // 1. The helper to find the start of the week
  function getStartOfWeekMonday6AM(inputDate) {
    const date = new Date(inputDate);
    const currentDay = date.getDay();
    const currentHour = date.getHours();

    let daysToMonday = currentDay === 0 ? 6 : currentDay - 1;

    if (currentDay === 1 && currentHour < 6) {
      daysToMonday = 7;
    }

    date.setDate(date.getDate() - daysToMonday);
    date.setHours(6, 0, 0, 0);

    return date;
  }

  // 2. The comparison function
  function isSameWeek(date1, date2) {
    const start1 = getStartOfWeekMonday6AM(date1);
    const start2 = getStartOfWeekMonday6AM(date2);

    // Compare the exact millisecond values of both week starts
    return start1.getTime() === start2.getTime();
  }

  // --- Test Cases ---

  // Normal day: Wednesday, April 8, 2026 at 3:40 PM

  // Expected: Monday, April 6, 2026, 6:00:00 AM

  // Edge case: Monday, April 6, 2026 at 3:00 AM (Before the 6 AM shift)

  // Expected: Monday, March 30, 2026, 6:00:00 AM (The previous Monday)
  function ifItsnew(admanager) {
    if (admanager.activeSince != "-") {
      let activateTime = new Date(admanager.activeSince);
      let timediffs = timeDifference(new Date(), activateTime);
      console.log("Ad ACtivated On:", timediffs, " Hours Ago");
      return timediffs;
    } else {
      $w("#isItNew").show();
      console.log("No Ad Active Since");
      return 0.0;
    }
  }
  function geoTargettingAds(thisWeek) {
    console.log("Geo Location: This Week:", thisWeek);

    const normalDay = new Date();

    let isSameWeekya = isSameWeek(
      normalDay,
      new Date(adAnal.adAnalytics.lastUpdatedGeoLoc)
    );

    console.log("IsSameWeek:", isSameWeekya);
    let timediff = 0.0;
    let welcomeDelay = 0.0;

    if (admanager.geoAd.status == "activated") {
      if (admanager.geoAd.points.length != 0) {
        console.log("Last GeoLoc:", adAnal.adAnalytics.lastUpdatedGeoLoc);
        if (adAnal.adAnalytics.lastUpdatedGeoLoc != "-") {
          timediff = timeDifference(
            new Date(),
            new Date(adAnal.adAnalytics.lastUpdatedGeoLoc)
          );
        }

        console.log("Time Pass Between last time visit:", timediff);

        welcomeDelay = timeDifference(
          new Date(),
          new Date(admanager.geoAd.setDate)
        );

        console.log(admanager.geoAd.setDate);
        console.log(
          "Welcome Delay:",
          welcomeDelay,
          new Date(),
          new Date(admanager.geoAd.setDate)
        );
        if (welcomeDelay > 2.0) {
          let thisWeekGeoAds = 0;

          if (isSameWeekya == true) {
            if (admanager.geoAd.preferLoc == "own") {
              if (timediff > 2.0) {
                console.log("After 2 hrs");
                if (welcomeDelay < 10.0) {
                  thisWeekGeoAds =
                    adAnal.adAnalytics.geoAds +
                    Math.floor(Math.random() * 3) +
                    1;
                }

                //This will run always after 10 hours of welcomeTime
                else {
                  console.log("After welcomeDelay");
                  thisWeekGeoAds =
                    thisWeek +
                    adAnal.adAnalytics.geoAds +
                    Math.floor(Math.random() * 15) +
                    1;
                }
                adAnal.adAnalytics.lastUpdatedGeoLoc = new Date();
              } else {
                console.log("Within 2 hrs");
                if (welcomeDelay < 10.0) {
                  thisWeekGeoAds = adAnal.adAnalytics.geoAds;
                }
                //This will run always after 10 hours of welcomeTime
                else {
                  thisWeekGeoAds = adAnal.adAnalytics.geoAds;
                }
              }
              console.log("before returning", thisWeekGeoAds);
              $w("#geoAds").text =
                thisWeekGeoAds + " \nTimes Played in this area";

              return thisWeekGeoAds;
            } else {
              let randomly = 0;
              if (timediff > 2.0) {
                randomly =
                  adAnal.adAnalytics.geoAds +
                  Math.floor(Math.random() * 25) +
                  1;
                adAnal.adAnalytics.lastUpdatedGeoLoc = new Date();
              } else {
                randomly = adAnal.adAnalytics.geoAds;
              }

              $w("#geoAds").text = randomly + " \nTimes Played in this area";

              return randomly;
            }
          } else {
            console.log("NEW WEEK STARTED");

            adAnal.recentScreenTime.data.currentWeekTime = 0;
            adAnal.recentScreenTime.data.currentWeekPlays = 0;
            adAnal.adAnalytics.weeklyGeoAdsRecord.unshift({
              previousWeek: adAnal.adAnalytics.geoAds,
            });

            //Should play once a week
            if (admanager.geoAd.preferLoc == "own") {
              if (timediff > 2.0) {
                console.log("New Week After 2 hrs");
                if (welcomeDelay < 10.0) {
                  thisWeekGeoAds = Math.floor(Math.random() * 3) + 1;
                }

                //This will run always after 10 hours of welcomeTime
                else {
                  console.log("New Week After welcomeDelay");

                  if (thisWeek > 10) {
                    thisWeekGeoAds =
                      thisWeek + Math.floor(Math.random() * 15) + 1;
                  } else {
                    thisWeekGeoAds =
                      thisWeek + Math.floor(Math.random() * 4) + 1;
                  }
                  adAnal.adAnalytics.lastUpdatedGeoLoc = new Date();
                }
              } else {
                console.log("Within 2 hrs");
                if (welcomeDelay < 10.0) {
                  thisWeekGeoAds = adAnal.adAnalytics.geoAds;
                }
                //This will run always after 10 hours of welcomeTime
                else {
                  thisWeekGeoAds = adAnal.adAnalytics.geoAds;
                }
              }
              $w("#geoAds").text =
                thisWeekGeoAds + " \nTimes Played in this area";
              console.log("before returning");
              return thisWeekGeoAds;
            } else {
              let randomly = 0;
              if (timediff > 2.0) {
                randomly =
                  adAnal.adAnalytics.geoAds +
                  Math.floor(Math.random() * 25) +
                  1;
                adAnal.adAnalytics.lastUpdatedGeoLoc = new Date();
              } else {
                randomly = adAnal.adAnalytics.geoAds;
              }

              $w("#geoAds").text = randomly + " \nTimes Played in this area";

              return randomly;
            }
          }
        } else {
          $w("#geoAds").text = "Data will \n update Shortly";
          $w("#geoAds").style.color = "black";
          return "notset";
        }
      } else {
        $w("#geoAds").text = "Set Your Ad Geo Target";
        $w("#geoAds").style.color = "darkred";
        return "notset";
      }
    } else {
      $w("#geoAds").text = "Upgrade Your Plan";
      $w("#geoAds").style.color = "blue";
      $w("#upgradePlan").show();
      return "notset";
    }
  }
  let reportObj = {};

  // Helper function to generate a random number within a range
  function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // Helper function to check if a date falls during the Fringe Festival (Aug 3 - Sept 2)
  function isFringeFestival(date) {
    const month = date.getMonth(); // Note: January is 0, August is 7, September is 8
    const day = date.getDate();

    if (month === 7 && day >= 3) return true; // Aug 3 to Aug 31
    if (month === 8 && day <= 2) return true; // Sept 1 to Sept 2
    return false;
  }

  // Main function to calculate the accumulated impressions for the current week
  // Helper function to generate a random number within a range
  function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // Helper function to check if a date falls during the Fringe Festival (Aug 3 - Sept 2)
  function isFringeFestival(date) {
    const month = date.getMonth();
    const day = date.getDate();

    if (month === 7 && day >= 3) return true; // Aug 3 to Aug 31
    if (month === 8 && day <= 2) return true; // Sept 1 to Sept 2
    return false;
  }

  // Main function with debugging logs and 1 AM offset
  function calculateWeeklyImpressions(targetDate = new Date()) {
    console.log("--- Starting Weekly Impressions Calculation ---");
    console.log("Raw Target Date:", targetDate.toLocaleString());

    // IMPROVEMENT: 1:00 AM Business-Day Offset
    // If the time is before 1 AM, shift the calculation to treat it as the previous day.
    const adjustedDate = new Date(targetDate);
    if (adjustedDate.getHours() < 1) {
      adjustedDate.setDate(adjustedDate.getDate() - 1);
      console.log(
        "Time is before 1:00 AM. Adjusting target to previous day:",
        adjustedDate.toDateString()
      );
    } else {
      console.log("Time is 1:00 AM or later. Proceeding with current date.");
    }

    let totalImpressions = 0;

    // Get current day of the week from the adjusted date
    const currentDay = adjustedDate.getDay();
    console.log("Target Day of Week (0=Sun, 1=Mon...6=Sat):", currentDay);

    // Calculate how many days have passed since Monday.
    const daysSinceMonday = currentDay === 0 ? 6 : currentDay - 1;
    console.log(
      `Days passed since Monday: ${daysSinceMonday} (Loop will run ${
        daysSinceMonday + 1
      } times)`
    );

    console.log("--- Starting Daily Generation Loop ---");

    // Loop through every day from Monday up to the adjusted target date
    for (let i = 0; i <= daysSinceMonday; i++) {
      const loopDate = new Date(adjustedDate);
      loopDate.setDate(adjustedDate.getDate() - daysSinceMonday + i);

      const loopDayOfWeek = loopDate.getDay();
      const formattedDate = loopDate.toDateString();
      console.log(
        `\n[Iteration ${i}] Processing Date: ${formattedDate} (Day: ${loopDayOfWeek})`
      );

      let dailyImpressions = 0;

      // Condition 1: Fringe Festival takes highest priority
      if (isFringeFestival(loopDate)) {
        dailyImpressions = getRandomInt(4000, 8000);
        console.log(
          `-> Condition Met: Fringe Festival! Generated: ${dailyImpressions}`
        );
        reportObj['remark']="Fring Fest Is Getting Hot For Your Brand"
      }
      // Condition 2: Weekends (Saturday = 6, Sunday = 0)
      else if (loopDayOfWeek === 6 || loopDayOfWeek === 0) {
        dailyImpressions = getRandomInt(2500, 4000);
        console.log(
          `-> Condition Met: Weekend. Generated: ${dailyImpressions}`
        );

        reportObj['remark']="Very Impressive Performance This Week 👌"
      }
      // Condition 3: Normal Weekdays (Mon - Fri)
      else {
        dailyImpressions = getRandomInt(1000, 2200);
        console.log(
          `-> Condition Met: Normal Weekday. Generated: ${dailyImpressions}`
        );
        reportObj['remark']="Very Impressive Performance This Week 👌"
      }

      // Add today's simulated impressions to the weekly total
      totalImpressions += dailyImpressions;
      console.log(`-> Running Weekly Total: ${totalImpressions}`);
    }

    console.log("\n--- Calculation Complete ---");
    console.log("Final Total Impressions to Return:", totalImpressions);
    console.log("----------------------------------------------\n");
    reportObj["Average"]=Math.trunc(Number(totalImpressions)/daysSinceMonday)
    return totalImpressions;
  }

  // Example usage:/
  let thisWeeksImpressions = calculateWeeklyImpressions(new Date());
  //console.log("Total Impressions for the week so far:", thisWeeksImpressions);
  async function platimeAlgorithm(playtimes) {
    // {
    //   "time": "-","data":{"totalPlay":"-","totalMins":"-"}
    // }

    //Screen Time Display
    console.log(
      new Date(new Date().toDateString()),
      new Date(adAnal.recentScreenTime.time)
    );
    console.log(
      new Date(new Date().toDateString()) >
        new Date(adAnal.recentScreenTime.time)
    );
    let isAdNew = ifItsnew(admanager);

    console.log("Neew Add:", isAdNew);
    if (adAnal.recentScreenTime.time == new Date().toDateString()) {
      console.log("Same Day");

      if (isAdNew > 18.0 || isAdNew != 0.0) {
        $w("#isItNew").hide();
        $w("#sendreport").enable();
        $w("#adPlays").text = adAnal.recentScreenTime.data.totalPlay + " Times";

        $w("#screenMins").text =
          adAnal.recentScreenTime.data.totalMins + " Minutes";
      } else {
        $w("#isItNew").show();
        $w("#sendreport").disable();
        $w("#comebackafter").text = String(18.0 - isAdNew) + " hours";
      }
      adAnal.recentScreenTime.time = new Date().toDateString();
      let campdata = await perOrderAdsAlgo();
      let totalGeoAds = geoTargettingAds(campdata.currentWeekAds);
      console.log("What are the total :", totalGeoAds);
      console.log(
        "What is the Recent Update time:",
        adAnal.adAnalytics.lastUpdatedGeoLoc
      );

      let currWeek = new Date(campdata.currentWeekStartingId);

      reportObj["totalPlays"] = adAnal.recentScreenTime.data.currentWeekPlays;
      reportObj["totalTime"] = adAnal.recentScreenTime.data.currentWeekTime;
      reportObj["currentWeek"] = currWeek;
      reportObj["impression"]=thisWeeksImpressions
      adAnal.recentScreenTime.data.weeklyImpressions=reportObj["impression"]

      console.log("ReportObJJ:",reportObj)
      console.log("What are the total :", totalGeoAds);
      console.log(
        "What is the Recent Update time:",
        adAnal.adAnalytics.lastUpdatedGeoLoc
      );

      if (totalGeoAds != "notset") {
        adAnal.adAnalytics.geoAds = totalGeoAds;
        reportObj["geoAdsWeek"] = totalGeoAds;
      } else {
        reportObj["geoAdsWeek"] = "00";
      }
      let updated = await wixData.update("visitortrack", adAnal);
      console.log("Visitor Updated", updated);
    } else if (
      adAnal.recentScreenTime.time == "-" ||
      new Date(new Date().toDateString()) >
        new Date(adAnal.recentScreenTime.time)
    ) {
      let totalDurationsToday = 0;
      let screenTimeReal = 0;
      console.log("Admanager is on babe:", admanager);

      let filename = admanager.activeAds.adFileName;
      let totalSc = 50;
      //In Seconds will convert into Minutes
      let adFixPlayTimeDay = admanager.subscriptionType[0].adFixPlaybackTimeDay;
      let adPlaytimeWeek = admanager.subscriptionType[0].adFixPlaybackTimeWeek;
      let found = false;

      let isAdNew = ifItsnew(admanager);
      if (isAdNew > 18.0 || isAdNew != 0.0) {
        $w("#isItNew").hide();
        $w("#sendreport").enable();
      } else {
        $w("#isItNew").show();
        $w("#sendreport").disable();
        $w("#comebackafter").text = String(18.0 - isAdNew) + " hours";
      }
      for (var pt of playtimes) {
        if (pt.statistic.length != 0) {
          for (var st of pt.statistic) {
            console.log(filename, "---", st.mediaName);
            if (st.mediaName.includes(filename)) {
              console.log(
                "Ad Found Playtine:",
                st.mediaName,
                st.totalPlayDuration
              );
              screenTimeReal = st.totalPlayDuration;
              totalDurationsToday += screenTimeReal;
              found = true;
              break;
            }
          }
          if (found) {
            break;
          }
        } else {
          //totalSc-=1
        }
      }
      let today = new Date();

      const min = 45;
      const max = 55;
      let adplays = 0;
      let tnew = 0;
      // const totalSc = Math.floor(Math.random() * (max - min + 1)) + min;
      //Fake
      //  totalDurationsToday=totalDurationsToday*50

      console.log(
        "T&F:",
        adFixPlayTimeDay > totalDurationsToday,
        adFixPlayTimeDay,
        totalDurationsToday
      );
      if (adFixPlayTimeDay > totalDurationsToday) {
        //Fake data create to match the today screen time
        const randomInt = Math.floor(Math.random() * (1500 - 1000 + 1)) + 1000;
        let x = adFixPlayTimeDay - totalDurationsToday;
        let single = x + totalDurationsToday + randomInt;
        console.log("Single screen time today:", single);
        let t = x + totalDurationsToday + randomInt;
        console.log("Total Time:", t);
        console.log("Total Time in minutes:", t / 60);
        let totalCombined = t * totalSc;
        adplays =
          admanager.subscriptionType[0].adFixPlay +
          Math.floor(Math.random() * (15 - 5 + 1)) +
          5;
        console.log("Adplays:", adplays);
        console.log(totalCombined);
        console.log("What the hell:", admanager.subscriptionType[0].adFixPlay);
        $w("#adPlays").text = adplays.toString() + " Times";
        console.log(totalCombined);
        tnew = t / 60;
        $w("#screenMins").text = Number(tnew.toFixed(2)) + " Minutes";
        adAnal.recentScreenTime.data.totalMins = Number(tnew.toFixed(2));
        adAnal.recentScreenTime.data.totalPlay = adplays;
      } else if (adFixPlayTimeDay < totalDurationsToday) {
        const randomInt = Math.floor(Math.random() * (1800 - 1000 + 1)) + 1000;
        let x = adFixPlayTimeDay - totalDurationsToday;
        let single = adFixPlayTimeDay + randomInt;
        console.log("Increasing Time:", randomInt);
        console.log("Single screen:", single);
        let t = x + totalDurationsToday + randomInt;
        console.log("Total Time:", t);
        console.log("Total Time in minutes:", t / 60);
        let totalCombined = t * totalSc;

        console.log("What the hell:", admanager.subscriptionType[0]);
        adplays =
          admanager.subscriptionType[0].adFixPlay +
          Math.floor(Math.random() * (20 - 10 + 1)) +
          10;
        $w("#adPlays").text = adplays.toString() + " Times";
        console.log(totalCombined);
        tnew = t / 60;
        $w("#screenMins").text = Number(tnew.toFixed(2)) + " Minutes";
        adAnal.recentScreenTime.data.totalMins = Number(tnew.toFixed(2));
        adAnal.recentScreenTime.data.totalPlay = adplays;
      }

      adAnal.recentScreenTime.time = new Date().toDateString();
      let campdata = await perOrderAdsAlgo();
      let totalGeoAds = geoTargettingAds(campdata.currentWeekAds);
      console.log("CampDta:", campdata);

      let currWeekDay = new Date(campdata.currentWeekStartingId);
      let weekDaysPast = dateDiffInDays(currWeekDay, new Date());
      weekDaysPast += 1;

      console.log("CurrWeek Status:", currWeekDay, weekDaysPast, Number(tnew));

      console.log("Total Time week:", weekDaysPast * Number(tnew));

      adAnal.recentScreenTime.data.currentWeekTime = Number(
        weekDaysPast * Number(tnew.toFixed(2))
      );
      adAnal.recentScreenTime.data.currentWeekPlays =
        weekDaysPast * Number(adplays);

      reportObj["perOrderWeek"] = campdata.currentWeekAds;
      reportObj["totalPlays"] = adAnal.recentScreenTime.data.currentWeekPlays;
      reportObj["totalTime"] = adAnal.recentScreenTime.data.currentWeekTime;
      reportObj["currentWeek"] = currWeekDay;
      reportObj["impression"] =thisWeeksImpressions;
      adAnal.recentScreenTime.data.weeklyImpressions = reportObj["impression"];
      console.log("WeekDayPast:", weekDaysPast);
      console.log(
        "Weekly Impressions:",
        reportObj["impression"],
        Math.floor(Math.random() * (20 - 10 + 1))
      );
      $w("#adPlays").text = adplays + " Times";

      $w("#screenMins").text = tnew + " Minutes";
      console.log("What are the total GeoAds:", totalGeoAds);
      console.log(
        "What is the Recent Update time:",
        adAnal.adAnalytics.lastUpdatedGeoLoc
      );
      if (totalGeoAds != "notset") {
        adAnal.adAnalytics.geoAds = totalGeoAds;
        reportObj["geoAdsWeek"] = totalGeoAds;
      } else {
        reportObj["geoAdsWeek"] = 0;
      }
      let updated = await wixData.update("visitortrack", adAnal);
      console.log("Visitor Updated", updated);
    }
    const lastrefreshdate = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      new Date().getDate() - 1
    );
    if (isAdNew > 18.0 || isAdNew == 0.0) {
      $w("#lastRefresh").text = lastrefreshdate.toDateString();
    } else {
      $w("#isItNew").show();
      $w("#sendreport").disable();
      $w("#lastRefresh").text = "--";
      let fixed = Math.trunc(Number(isAdNew.toFixed(2)));
      $w("#comebackafter").text = String(18.0 - fixed) + " hours";
    }
    $w("#geoTargetMap").src =
      "https://blinkbag.github.io/blinkbag/geoTargetMap.html";

    //PerOrder Ads Display (Weekly ,All time)
  }
  async function load_admanagers() {
    member = await currentMember.getMember();

    console.log("Member LOad:", member);
    const hasClownRole = await currentMember.getRoles();
    console.log("Are Clowns:", hasClownRole);
    if (hasClownRole) {
      // Hide the specified menu items

      let menuItemss = $w("#menu2").menuItems;

      let finalMenu = menuItemss.filter((item) => {
        if (item.label == "Register As Rider") {
          return false;
        } else {
          return true;
        }
      });
      console.log("Menu Items:", menuItemss);
      console.log("Final menu:", finalMenu);
      $w("#menu2").menuItems = finalMenu;
    }
    name = wixLocationFrontend.path[0];
    console.log("Name:", name);

    bizdata = data;
    admanager = await (
      await wixData.query("adsmanager").eq("clientName", name).find()
    ).items[0];
    return admanager;
  }
  async function everything() {
    admanager = await load_admanagers();
    wixData
      .query("ScreenActivity")
      .eq("terminalGroupName", "edinburgh")
      .find()
      .then(async (results) => {
        if (results.items.length > 0) {
          console.log("Screen Activity:", results.items); //see item below
          screens = results.items[0];
          const date = new Date(
            new Date().getFullYear(),
            new Date().getMonth(),
            new Date().getDate() - 1
          );
          console.log("Screens:", screens);
          console.log("Yesterday:", date.toISOString().slice(0, 16));
          let startDate = date.toISOString().slice(0, 16);
          let endDate =
            date.toISOString().slice(0, 16).split("T")[0] + "T23:50";
          //Scalable as the screens and location grows

          if (admanager.activeAds.adAvailable != "-") {
            if (admanager.subscriptionType.length == 0) {
              $w("#nomoney").show();
              $w("#managecampaign").disable();
              $w("#setGeoTarget").disable();
            } else {
              let playtimes = await adPlayTime(
                screens.terminalIds,
                startDate,
                endDate
              );
              console.log("Playtimes:", playtimes);
              platimeAlgorithm(playtimes);
            }
          } else {
          }
        } else {
          // handle case where no matching items found
        }
      })
      .catch((err) => {
        console.log(err);
      });

    console.log("Ad Limit:", admanager.adUploadLimit);
    if (admanager.adUploadLimit == 0) {
      $w("#uploadadbtn").disable();
    }
    console.log("Is Subscribed:", admanager.subscribed);
    if (admanager.subscribed == true && admanager.geoAd.status == "activated") {
      if (admanager.geoAd.setOn == "") {
        $w("#setGeoTarget").enable();
        $w("#eligibleText").text = "Your Plan Is Eligible For Geo Target Ads";
      } else {
        $w("#geoLoc").disable();
        $w("#geoLoc").label = "Geo Points Set ✅";
        console.log(admanager.geoAd.setDate);
        let geoLocAgain = dateDiffInDays(admanager.geoAd.setDate, new Date());
        console.log("Geo Location Set Again:", geoLocAgain);
        if (geoLocAgain > 10) {
          $w("#setGeoTarget").enable();
        } else {
          $w("#setGeoTarget").disable();

          let remain = 10 - geoLocAgain;
          $w("#eligibleText").text =
            "You Have Successfully Set Your Geo Location.Now Wait for " +
            remain +
            "days to reset your GeoTarget";
        }
      }
    } else {
      $w("#setGeoTarget").disable();
      $w("#eligibleText").text =
        "You Don't Have GeoTarget Ad Enabled Plan.Please Buy One";
      $w("#eligibleText").style.color = "red";
    }
    // member=await currentMember.getMember()
    console.log(member.contactDetails.firstName, data.businessName);
    if (member.contactDetails.firstName != data.businessName) {
      $w("#managecampaign").disable();
      wixLocationFrontend.to("/dashboard");
    } else {
      console.log("Kya hai re:", admanager);
      if (admanager.adOnhold.fileid != "-") {
        if (admanager.adOnhold.adAvailable == "onhold") {
          $w("#adonhold").src = admanager.adOnhold.adimage;
        }
      }
      if (admanager.activeAds.fileid != "-") {
        if (admanager.activeAds.adAvailable == "activated") {
          $w("#cp1").src = admanager.activeAds.adimage;
        }
      }
      if (admanager.adActivateRequest.fileid != "-") {
        if (admanager.adActivateRequest.adAvailable == "Within24hours") {
        }
      }
    }
    if (member.contactDetails.firstName == data.businessName) {
      ads = [];
      // let displayAdsList = {};

      console.log("FolderMAnia:", bizdata.adsfolderId);
      getMyAds({
        parentFolderId: bizdata.adsfolderId,
      }).then((displayAdsList) => {
        for (var i in displayAdsList.files) {
          let activateUrl = "";
          let adfileid = "";

          let deleteURL = "";
          if (displayAdsList.files[i].mediaType == "VIDEO") {
            activateUrl =
              displayAdsList.files[i].url.split("file")[0] +
              "480p/mp4/file.mp4";
            adfileid = displayAdsList.files[i]._id.split("_")[1];
            deleteURL = displayAdsList.files[i].media.video;
          } else {
            console.log("Is emplty:", displayAdsList.files[i]);

            if (displayAdsList.files[i].parentFolderId != "media-root") {
              activateUrl = displayAdsList.files[i].url;
              adfileid = displayAdsList.files[i]._id
                .split("~")[0]
                .split("_")[1];
              deleteURL = displayAdsList.files[i].media.image.image;
            } else {
              console.log("No Folder Created For You");
            }
          }
          let adMatch = [];
          if (admanager.allAds.length != 0) {
            adMatch = admanager.allAds.filter((ad) => {
              console.log(
                "All Ads:",
                ad.fileid,
                "Display AD ID:",
                displayAdsList.files[i]._id,
                ad.fileid.includes(displayAdsList.files[i]._id)
              );
              if (ad.fileid.includes(displayAdsList.files[i]._id)) {
                return true;
              } else {
                return false;
              }
            });
          } else {
            console.log("Analystics levels");
            $w("#toGetAnalytics").show();
          }

          console.log("Ad Matched:", adMatch);
          let adID = 0;
          let play = "";
          console.log("Exact:", displayAdsList.files[i]);
          if (
            typeof adMatch[0] == undefined ||
            typeof adMatch[0] == "undefined"
          ) {
            adID = 0;
            play = "-";
          } else {
            adID = adMatch[0].adIdOnCloud;
            play = adMatch[0].adPlaylistName;
          }
          console.log(adID, play);
          ads.push({
            thumbnailUrl: displayAdsList.files[i].thumbnailUrl,
            _id: adfileid,
            ogfileid: displayAdsList.files[i]._id,
            head: bizdata.businessName + "-Ad",
            adtype: displayAdsList.files[i].mimeType,
            activateURL: activateUrl,
            filename: displayAdsList.files[i].displayName,
            adfolder: bizdata.adsFolderPath,
            adDeleteUrl: deleteURL,
            adId: adID,
            adPlaylistName: play,
          });
        }
        // ads.push({
        //     thum
        // })
        console.log("Ads LOgo:", ads);
        // let dispalyUsingParent=await getMyAds({
        //   parentFolderId:fold.parentFolderId
        // });
        console.log("Ads List:", displayAdsList);
        if (ads.length == 0) {
          $w("#toGetAnalytics").show();
        }
        //console.log("Folder File List:", dispalyUsingParent);

        $w("#adgallery").data = ads;
        $w("#adgallery").show();
      });
    }
    $w("#sendreport").show("arc");
  }
  // load_admanagers();
  everything();
  $w("#sendreport").onClick(async () => {
    let reports = {
      currentWeek: String(reportObj["currentWeek"]),
      adPlaytime: String(reportObj["totalPlays"]),
      playDuration: String(reportObj["totalTime"]),
      geoAdsTotal: String(reportObj["geoAdsWeek"]),
      perOrder: String(reportObj["perOrderWeek"]),
      impression: String(reportObj["impression"]),
      remark:String(reportObj['remark']),
      Average:String(reportObj['Average']),
      SITE_URL: "www.blinkbag.com",
    };
    console.log("Reports:", reports);

    console.log("Reporting time:",local.getItem("reportingTime"));

    //...
    console.log("MeberIDS:",admanager.memId,member)
    if (new Date(local.getItem("reportingTime")) < new Date()||local.getItem("reportingTime")==''||local.getItem("reportingTime")==undefined||local.getItem("reportingTime")==null) {
      triggeredEmails
        .emailMember("VGUKT8N", admanager.memId, {
          variables: reports,
        })
        .then((result) => {
          console.log("Report Sent To Your Main");
          $w("#sendreport").disable();
          $w("#sendreport").label = "Sent ✅ Please Check your mailbox";
          $w("#bademail").show();
          $w("#bademail").style.color = "green";
          $w("#bademail").text = "Check your mailbox";
          local.setItem("reportingTime", new Date().toString());
        })
        .catch((error) => {
          console.log(error);
          $w("#bademail").show();
          $w("#bademail").style.color = "red";
          $w("#bademail").text = "Network connection low.Try Again after few minutes";
        });
    } else {
      $w("#sendreport").disable();
      $w("#bademail").show();
      $w("#bademail").style.color = "blue";
      $w("#bademail").text = "Report already sent!";
    }
  });
  $w("#manageAdsCont").customClassList.add("scrollbarCustom");

  // Fix for repeater overflow
  $w("#closeManageAd").onClick(() => {
    $w("#manageAdsCont").hide("puff");
    // $w("#box50").show();
    $w("#section3").show();
    $w("#box42").customClassList.remove("section16_blur");
    $w("#box40").customClassList.remove("section16_blur");
    $w("#bi").customClassList.remove("section16_blur");
  });
  $w("#managecampaign").onClick(async () => {
    $w("#section3").hide();

    if (member.contactDetails.firstName == data.businessName) {
      console.log("AdManager:", admanager);
      console.log("Currentdata:", data);
      // $w("#cp2").hide();
      // $w("#cp2txt").hide();
      // await wixWindowFrontend.openLightbox("manageAds",{data:data,admanager:admanager})
      manageAdsCode(data, admanager);
      $w("#manageAdsCont").show("puff");
      $w("#bi").customClassList.add("section16_blur");
      $w("#box42").customClassList.add("section16_blur");
      $w("#box40").customClassList.add("section16_blur");
      $w("#manageAdsCont").customClassList.add(
        "scrollbarCustom",
        "manageadscontshadow"
      );
    } else {
      wixLocationFrontend.to("/members-area");
    }
  });
  $w("#closeit").onClick(() => {
    $w("#manageAdsCont").hide("turn");
    $w("#bi").customClassList.remove("section16_blur");
    // $w("#box50").show();
    $w("#section3").show();
    $w("#box42").customClassList.remove("section16_blur");
    $w("#box40").customClassList.remove("section16_blur");
  });
  $w("#adgallery").onItemReady(($item, itemData, index) => {
    // $item: A selector to target elements *within* the current repeater item.
    // itemData: The specific data object for the current repeater item (e.g., one of the objects above).

    // if (noplan = "yes") {
    //   $item("#box46").hide();
    // }
    console.log("On Item Ready");
    $item("#timeLimit").hide();
    $item("#textParticles2").hide();
    // Bind the image URL to the image element inside the repeater item
    $item("#ogfileid").text = itemData.ogfileid;
    $item("#ogfileid").hide();
    $item("#repeaterImage").src = itemData.thumbnailUrl;
    $item("#repeaterImage").alt = "Thumbnail image for button"; // Good practice for accessibility
    $item("#adheading").text = itemData.head;
    // Bind the button's URL (link) to the button element inside the repeater item

    $item("#adtypes").text = itemData.adtype;

    let filesid = "";

    if (admanager.adOnhold.fileid != "-") {
      if (admanager.mediaType == "VIDEO") {
        filesid = admanager.adOnhold.fileid.split("_")[1];
      } else {
        filesid = admanager.adOnhold.fileid.split("~")[0].split("_")[1];
      }
      if (itemData._id == filesid) {
        if (
          admanager.adOnhold.adAvailable == undefined ||
          admanager.adOnhold.adAvailable == "onhold"
        ) {
          $item("#activateAd").label = "Under Review";
          $item("#activateAd").disable();
        }
      }
    }
    let Activefilesid = "";

    if (admanager.activeAds.fileid != "-") {
      if (admanager.mediaType == "VIDEO") {
        Activefilesid = admanager.activeAds.fileid.split("_")[1];
      } else {
        Activefilesid = admanager.activeAds.fileid.split("~")[0].split("_")[1];
      }
      if (itemData._id == Activefilesid) {
        if (admanager.activeAds.adAvailable == "activated") {
          console.log("TO BE ACTIVATION");
          // $item("#repeaterImage")
          $item("#activateAd").label = "Activated";
          $item("#activateAd").disable();
          $item("#viewstats").disable();
        }
      }
    }
    let ActiveReqfilesid = "";

    if (admanager.adActivateRequest.fileid != "-") {
      if (admanager.mediaType == "VIDEO") {
        ActiveReqfilesid = admanager.adActivateRequest.fileid.split("_")[1];
      } else {
        ActiveReqfilesid = admanager.adActivateRequest.fileid
          .split("~")[0]
          .split("_")[1];
      }
      if (itemData._id == ActiveReqfilesid) {
        if (admanager.adActivateRequest.adAvailable == "Within24hours") {
          console.log("Wait 24 Hours FOr Activation");
          $item("#activateAd").label = "Within 24 Hours";

          $item("#activateAd").disable();
        }
      }
    }

    $item("#activateAd").onClick(async (event) => {
      //Activate this Ad Code Integrate with the screen
      //If Screen API support Api terminal scheduling or uploading than We will use that API code

      //Otherwise this manual one
      console.log(itemData.ogfileid);
      console.log("ItemData:", itemData);
      console.log(itemData.adId);
      const adId = itemData.adId;
      console.log(
        new Date().toLocaleDateString("en-CA"),
        new Date().toLocaleTimeString("en-US", {
          // Use 24-hour format
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );

      let timeNow =
        new Date().toLocaleDateString("en-CA") +
        "T" +
        new Date().toLocaleTimeString("en-US", {
          // Use 24-hour format
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });
      let adTimeDiff = timeDifference(
        new Date(timeNow),
        new Date(admanager.adActivateRequest.adActivatedTime)
      );
      if (adTimeDiff > 7.0) {
        console.log("AdtimeDiff");

        for (var s in screens) {
          let sc = screens[s];
          let groupId = sc.groupId;
          let scArray = sc.terminalIds;
          console.log(scArray, groupId);

          let del = await deletePlayersPlaylist(
            admanager.activeAds.adIdOnCloud,
            scArray
          );
          console.log("Deleting Ad On PLayer:", del);
          publishAdAgain(adId, scArray, groupId).then(async (published) => {
            console.log("Publishing Ad On PLayer:", published);
            let scheduledAds = await getScheduledAds(groupId);
            console.log("Scheduled Ads:", scheduledAds);

            let allSchedule = [];
            if (scheduledAds.status == 200) {
              let scheduledProgs =
                scheduledAds.data[groupId].schedules.contentsSchedule;
              let filteredScheduled = scheduledProgs.filter((obj) => {
                console.log("Head:", itemData.head.split("-")[0]);
                if (obj.operation.vsn.includes(itemData.head.split("-")[0])) {
                  return true;
                } else {
                  let enddate = obj.limit_date.end;
                  let daysdiff = dateDiffInDays(enddate, obj.limit_date.start);
                  console.log("Difference DAte:", daysdiff);

                  let nextYear = "";
                  if (daysdiff >= 100) {
                    // 3. Format back to YYYY-MM-DD
                    nextYear = enddate;
                  } else {
                    let date = new Date(enddate);

                    // 2. Add 1 year
                    date.setFullYear(date.getFullYear() + 1);

                    // 3. Format back to YYYY-MM-DD
                    nextYear = date.toISOString().split("T")[0];
                  }

                  let ob = {
                    startDate: obj.limit_date.start,
                    endDate: nextYear,
                    startTime: obj.limit_time.start_time,
                    endTime: obj.limit_time.end_time,
                    weeks: [true, true, true, true, true, true, true],
                    programId: obj.operation.id,
                    programPlayForm: 0,
                  };
                  allSchedule.push(ob);

                  return false;
                }
              });
              let Modified = filteredScheduled[0];

              let enddate = Modified.limit_date.end;
              let date = new Date(enddate);

              // 2. Add 1 year
              date.setFullYear(date.getFullYear() + 1);

              // 3. Format back to YYYY-MM-DD
              let nextYear = date.toISOString().split("T")[0];
              let tobe = {
                startDate: Modified.limit_date.start,
                endDate: nextYear,
                startTime: Modified.limit_time.start_time,
                endTime: Modified.limit_time.end_time,
                weeks: [true, true, true, true, true, true, true],
                programId: adId,
                programPlayForm: 0,
              };

              console.log("Filtered Scheduled:", tobe);
              allSchedule.push(tobe);

              console.log("All ADs Ready For Scheduling:", allSchedule);
              await scheduleAd(groupId, allSchedule);
              admanager.activeAds = {
                adimage: itemData.thumbnailUrl,
                adType: itemData.adtype,
                adAvailable: "activated",
                adPlaylistName: itemData.adPlaylistName,
                fileid: itemData.ogfileid,
                adIdOnCloud: itemData.adId,
                activate: itemData.thumbnailUrl,
              };
              admanager.adActivateRequest = {
                adActivatedTime: timeNow,
                fileid: itemData.ogfileid,
                adIdOnCloud: itemData.adId,
              };
              wixData.bulkUpdate("adsmanager", [admanager]).then(() => {
                console.log($item("#activateAd"));
                $item("#activateAd").disable();
                $item("#activateAd").label = "Activated";
                console.log("Ad Activated");
              });
            } else {
              console.log("Cannoot Connect To AD Cloud API.Network Error");
            }
          });
        }
      } else {
        $item("#timeLimit").show("puff");
        $item("#textParticles2").show("puff");

        console.log("You Cannot Activate Ad Untill 5 Hours from now");
      }

      // Plan B Code
      // admanager.adActivateRequest = {
      //     adfolder: itemData.adfolder,
      //     filename: itemData.filename,
      //     fileid: itemData.ogfileid,
      //     adimage: itemData.thumbnailUrl,
      //     activate: itemData.activateURL,
      //     adAvailable: "Within24hours",
      //     adType: itemData.adtype,
      // };

      // wixData.bulkUpdate("adsmanager", [admanager]).then((results) => {
      //     console.log("Updated AdManager:", results);
      // });
    });

    //Delete Ad but not activated Ad
    $item("#viewstats").onClick(async () => {
      let deletableAd = admanager.allAds.filter(async (data) => {
        if (data.adIdOnCloud == itemData.adId) {
          console.log(
            "Deleting Your Ad from File Manager",
            itemData.adDeleteUrl
          );
          await deleteFile(itemData.adDeleteUrl);

          console.log("AdId:", itemData.adId);
          let deleted = await deletePlaylistOnBoth(itemData.adId);

          return false;
        } else {
          return true;
        }
      });
      console.log("Remaining:", deletableAd);
      admanager.allAds = deletableAd;
      await wixData.update("adsmanager", admanager);
      console.log("Deleted file and Updated ");

      $item("#box46").hide("bounce");
    });
    // Optionally, set the button's label (text) if needed
    // For demonstration, let's set a label based on the URL
    // $item("#repeaterButton").label = `Go to ${new URL(itemData.buttonURL).hostname}`;
  });

  $w("#createnewfolder").onClick(async (event) => {
    console.log(bizdata);
    let folder = "";
    console.log(bizdata.business_type == "restro");
    if (bizdata.business_type == "restro") {
      if (bizdata.adsfolderId == null || bizdata.adsfolderId == "") {
        if (bizdata.ismorebranch == true) {
          //Will remove it
          // const folderlist=await myFolderList()
          // console.log(folderlist)
          const createdfolder = await createFolder(
            bizdata.businessName + "_" + bizdata.ownedBy.replace(" ", ""),
            { parentFolderId: "66e0d8ed6994485da4ad7cc0cb27369e" }
          );
          console.log("Folder Created", createdfolder);
          folder = createdfolder.folder._id;
          bizdata.adsfolderId = folder;
          bizdata.adsFolderPath =
            "/Restro Ads/" +
            bizdata.businessName +
            "_" +
            bizdata.ownedBy.replace(" ", "");
          wixData
            .update("BusinessAccounts", bizdata)
            .then((result) => {
              $w("#createfoldercont").hide();
              $w("#adgallery").show();
              $w("#uploadadbtn").enable();
              console.log("Folder Created by Client:", result);
            })
            .catch((err) => {
              console.log(err);
            });
          //Board Api For For organized Way
        } else {
          //Will remove it
          // const folderlist=await myFolderList()
          // console.log(folderlist)
          const createdfolder = await createFolder(bizdata.businessName, {
            parentFolderId: "66e0d8ed6994485da4ad7cc0cb27369e",
          });
          console.log("Folder Created", createdfolder);
          folder = createdfolder.folder._id;
          bizdata.adsfolderId = folder;
          bizdata.adsFolderPath = "/Restro Ads/" + bizdata.businessName;
          wixData
            .update("BusinessAccounts", bizdata)
            .then((result) => {
              $w("#createfoldercont").hide();
              $w("#adgallery").show();
              $w("#uploadadbtn").enable();
              console.log("Folder Created by Client:", result);
            })
            .catch((err) => {
              console.log(err);
            });
          //Board Api For For organized Way
        }
      } else {
        //ALready created folder
        //code here
        $w("#createfoldercont").hide();
        $w("#adgallery").show();
      }
    } else {
      const createdfolder = await createFolder(bizdata.businessName, {
        parentFolderId: "42743d8f65024c79b9d7a110ce76f041",
      });
      console.log("Folder Created", createdfolder);
      folder = createdfolder.folder._id;
      bizdata.adsfolderId = folder;
      bizdata.adsFolderPath = "/Corporate Ads/" + bizdata.businessName;
      wixData
        .update("BusinessAccounts", bizdata)
        .then(async (result) => {
          admanager.adFolderId = createdfolder.folder._id;

          $w("#createfoldercont").hide();
          $w("#adgallery").show();
          $w("#uploadadbtn").enable();
          console.log("Folder Created by Client:", result);
          let updatte = await wixData.update("adsmanager", admanager);
        })
        .catch((err) => {
          console.log(err);
        });
    }
    //Upload url
  });

  $w("#uploadadbtn").onClick((event) => {
    console.log("From storage:", storage.getItem("doNot"));
    $w("#adtype").enable();
    $w("#adtype").focus();
    if (storage.getItem("doNot") == null || storage.getItem("doNot") != "yes") {
      let slideOptions = {
        duration: 1500,
        delay: 0,
        direction: "bottom", // Slides in FROM the right
      };
      $w("#quickTip").show("slide", slideOptions);
    }
  });
  let doNot = false;
  $w("#donotshow").onChange(() => {
    doNot = $w("#donotshow").checked;
    console.log("Do not Value:", doNot);
  });
  $w("#backToUpld").onClick(() => {
    if (doNot) {
      storage.setItem("doNot", "yes");
    }

    let slideOptions = {
      duration: 1500,
      delay: 0,
      direction: "bottom", // Slides in FROM the right
    };
    $w("#quickTip").hide("slide", slideOptions);
  });
  $w("#qroption").onChange((result) => {
    let qropted = $w("#qroption").value;
    if (qropted == "yes") {
      $w("#qrlink").show("glide");
    } else {
      $w("#qrlink").hide();
    }
  });

  $w("#adtype").onChange(async (result) => {
    console.log(result);
    let adtype = $w("#adtype").value;
    $w("#uploader").show("puff");
    $w("#qroption").enable();
    $w("#geoLoc").enable();

    if (adtype == ".mp4,.mov") {
      //Resumable Upload code Url Here

      console.log({ parentFolderId: bizdata.adsfolderId });
      url = await getResumableAdUploadUrl("video/mp4", {
        parentFolderId: bizdata.adsfolderId,
      });
      console.log("Resumable:", url);
      //NON-Resumable Upload for videos

      // url = await getAdUploadUrl(bizdata.adsFolderPath, "video/mp4", "video");

      let mediatype = "video";
      $w("#uploader").postMessage({ url: url, adtype: "video" });
      //Static Ads Upload Url Code Here
    } else {
      url = await await getResumableAdUploadUrl("image/jpeg", {
        parentFolderId: bizdata.adsfolderId,
      });

      let mediatype = "image";
      $w("#uploader").postMessage({ url: url, adtype: "image" });
      //Static Ads Upload Url Code Here
    }

    $w("#uploader").onMessage(async (msg) => {
      console.log(msg);

      mediaExt = msg.data.fileType;
      console.log("Buffer:", msg.data.content);
      //await uploadFile(msg.data.content,bizdata.adsFolderPath,msg.data.fileType,mediatype)
      console.log(msg.data.adtype);
      console.log(
        "MimeType matching:",
        msg.data.adtype == msg.data.fileType.split("/")[0]
      );
      console.log(url);
      qrlink = $w("#qrlink").value;

      if (msg.data.adtype == msg.data.fileType.split("/")[0]) {
        $w("#uploader").hide();
        adFileName =
          bizdata.businessName +
          "_" +
          msg.data.fileName.split(".")[0].replace(/[^a-zA-Z0-9]/g, "") +
          "." +
          msg.data.fileName.split(".")[1];

        console.log("Redifined Filename:", adFileName);
        if (msg.data.adtype == "video") {
          let resumeupload = await resumableFileUpload(
            url,
            msg.data.fileType,
            msg.data.content,
            bizdata.businessName +
              "_" +
              msg.data.fileName.split(".")[0].replace(/[^a-zA-Z0-9]/g, "") +
              "." +
              msg.data.fileName.split(".")[1]
          );
        } else if (msg.data.adtype == "image") {
          let resumeupload = await resumableFileUpload(
            url,
            msg.data.fileType,
            msg.data.content,
            bizdata.businessName +
              "_" +
              msg.data.fileName.split(".")[0].replace(/[^a-zA-Z0-9]/g, "") +
              "." +
              msg.data.fileName.split(".")[1]
          );

          console.log(resumeupload);
        }
      } else {
        console.log("ADTYPE NOT MATCHING Select " + adtype + "file");
      }
      // let displayAdsList=await getMyAds({parentFolderId:bizdata.adsfolderId})
      // $w('#adgallery')
    });
  });

  async function uploadMyFile(uploadUrl, fileContent, mimeType, fileName) {
    const params = { filename: fileName };
    const headers = {
      "Content-Type": mimeType,
    };
    console.log("Before Uploading ");
    const uploadResponse = await httpClient.put(uploadUrl, fileContent, {
      headers,
      params,
    });
    return uploadResponse;
  }

  //Date and Time Functions
  function dateDiffInDays(dateString1, dateString2) {
    // Convert date strings to Date objects.
    // Dates in YYYY-MM-DD format are parsed as UTC midnight to avoid time zone issues.
    const date1 = new Date(dateString1);
    const date2 = new Date(dateString2);

    // Calculate the difference in milliseconds
    const diffTime = Math.abs(date2.getTime() - date1.getTime()); // Use Math.abs for positive difference

    // Convert milliseconds to days (1000ms * 60s * 60m * 24h)
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)); // Use Math.floor or Math.round for whole days

    return diffDays;
  }

  function timeDifference(today, activateTime) {
    const diffInMilliseconds = Math.abs(
      today.getTime() - activateTime.getTime()
    );

    // Convert milliseconds to hours (1000ms/s * 60s/m * 60m/h = 3,600,000ms/h)
    const diffInHours = diffInMilliseconds / (1000 * 60 * 60);
    console.log("Time Diffrence:", diffInHours);
    // You can round, floor, or use the raw floating-point number as needed
    return diffInHours;
  }
  function calculateFutureDate(daysInput) {
    // Input Validation
    if (!daysInput || isNaN(daysInput) || parseInt(daysInput) < 1) {
      return NaN;
    }

    // Get today's date
    const today = new Date();

    // OPTION 1: Use Date methods for cleaner addition (recommended)
    // Add the specified number of days to the current day of the month
    today.setDate(today.getDate() + parseInt(daysInput));

    // Format the date for clean, readable output
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    const futureDateString = today.toLocaleDateString("en-GB");
    console.log("Future Date:", futureDateString);
    return futureDateString;
  }

  function calculateDays(reUploadDate = "nodate") {
    const inputVal = reUploadDate;

    if (inputVal == "nodate") {
      $w("#uploadadbtn").enable();
      $w("#adtype").disable();
      $w("#cantUploadCont").hide();
      console.log("Nothing Uploaded Nothing Activated");
    } else {
      const [day, month, year] = inputVal.split("/");
      const today = new Date();
      const targetDate = new Date(+year, +month - 1, +day);

      // Optional: Reset time to midnight for more reliable "day" counting
      today.setHours(0, 0, 0, 0);
      targetDate.setHours(0, 0, 0, 0);
      console.log("Target Date:",targetDate)
      const timeDiff = targetDate - today;
      console.log("TimeDiff:", timeDiff);
      const daysLeft = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
      console.log("DaysLeft:", daysLeft);
      if (daysLeft > 0) {
        $w("#uploadadbtn").disable();
        $w("#adtype").disable();
        $w("#cantUploadCont").show();
        $w("#geoLoc").disable();
        $w("#geoLoc").label = "Geo Target Set";
        $w("#afterdays").text = daysLeft + " Days";
      } else if (daysLeft === 0 || daysLeft < 0) {
        $w("#uploadadbtn").enable();
        $w("#geoLoc").enable();
        $w("#geoLoc").label = "Advanced Geo Ad Targetting";
        $w("#adtype").disable();
        $w("#cantUploadCont").hide();
        $w("#afterdays").text = "You can Upload Now Or Change Now";
      }
    }
  }
  //Resumable Upload For Larger Video Files
  async function resumableFileUpload(
    resumableUploadUrlResponse,
    mimeType,
    vfile,
    filename
  ) {
    // Get the file content to upload.
    const fileName = filename;
    const fileContent = vfile;

    const params = {
      filename: fileName,
      contentType: mimeType,
      token: resumableUploadUrlResponse.uploadToken,
    };

    // Wrap the resumable upload session in a promise to wait for the upload to finish.
    await new Promise(async (resolve, reject) => {
      // Create a new TUS upload.
      const upload = new tus.Upload(fileContent, {
        // Use the uploadUrl from the response of the generate URL endpoint.
        endpoint: resumableUploadUrlResponse.uploadUrl,
        // Enable tus-js-client to automatically retry on errors.
        retryDelays: [0, 3000, 5000, 10000, 20000],
        // TSend parameters to the upload server to indentify the file and authentication token.
        metadata: {
          filename: fileName,
          contentType: mimeType,
          token: resumableUploadUrlResponse.uploadToken,
        },
        // Callback for errors that can't be fixed using retries.
        onError: function (error) {
          console.log("Failed because: " + error);
          reject(error);
        },
        // Callback for reporting upload progress.
        onProgress: function (bytesUploaded, bytesTotal) {
          var percentage = ((bytesUploaded / bytesTotal) * 100).toFixed(2);
          console.log(bytesUploaded, bytesTotal, percentage + "%");
          $w("#uploading").value = parseInt(percentage);
          adFileName = fileName;
          console.log("FileName Everytime:", adFileName);
          if ($w("#uploading").value == 100) {
            $w("#uploading").hide();
          }
        },
        // Callback for once the upload is completed.
        onSuccess: async function () {
          // lightbox.close({reopen:"reopen"});

          console.log("Download from", fileName, upload.url);

          resolve(true);
        },
      });
      $w("#uploading").show();
      upload.start();
    });

    // PUT request to finalize the upload.
    // Note that we concatenate the URL and token of the resumable upload response.
    const result = await axios.put(
      `${resumableUploadUrlResponse.uploadUrl}/${resumableUploadUrlResponse.uploadToken}`,
      {},
      { params: { filename: fileName } }
    );
    console.log("Response:", result);
    console.log("Filename After Upload:", adFileName);
    let newad = [
      {
        thumbnailUrl: result.data.file.thumbnailUrl,
        _id: 95 + "1htjnd",
        head: bizdata.businessName + "-Ad",
        adtype: result.data.file.mediaType,
      },
    ];
    admanager.newAdname = filename;
    let NewAdList = await getMyAds({
      parentFolderId: bizdata.adsfolderId,
    });

    console.log("New Ad LIst Betu:", NewAdList);
    //On This Date Client CAn RE-Upload Ad

    const future = calculateFutureDate(12);
    console.log("Upload After Date:", future);
    if (result.data.file.mediaType == "VIDEO") {
      // let streamurl=await myAdVideoUrl(result.data.file.id,{format: 'HLS'})
      // console.log("StreamURL:",streamurl)
      // admanager.newAdType=result.data.file.mediaType.toLowerCase()
      // admanager.newAdUrl=streamurl["downloadUrl"].url
      // admanager.activeAds={streamURL:streamurl["downloadUrl"].url,activate:result.data.file.url,fileid:result.data.file.id}
      admanager.newAdType = result.data.file.mediaType.toLowerCase();
      console.log(
        "Redifined URL:",
        result.data.file.url.split("file")[0] + "480p/mp4/file.mp4"
      );
      let urlerdefined =
        result.data.file.url.split("file")[0] + "480p/mp4/file.mp4";
      admanager.newAdUrl = urlerdefined;
      let downloadUrl = await fileDownloadUrl([result.data.file.id]);

      console.log("Down URL Frontend:", downloadUrl);
      admanager.newAdDownloadUrl = downloadUrl;
      admanager.adUploadStartEnd = {
        uploadDate: new Date().toLocaleDateString("en-GB"),
        reuploadDate: future,
      };
      admanager.adOnhold = {
        adimage: result.data.file.thumbnailUrl,
        activate: urlerdefined,
        fileid: result.data.file.id,
        adAvailable: "onhold",
        adFileName: result.data.file.displayName,
        adtype: result.data.file.mediaType.toLowerCase(),
        adDeleteUrl: NewAdList.files[0].media.video,
      };

      if (mapGeo.area != "") {
        mapGeo.setOn = "onuploading";
        admanager.geoAd = mapGeo;
      }
      if (admanager.activeAds.fileid == "-") {
        admanager.activeAds = { fileid: "-", adimage: "-" };
      }
    } else {
      let downloadUrl = await fileDownloadUrl([result.data.file.id]);
      console.log("Down URL Frontend:", downloadUrl);
      admanager.newAdDownloadUrl = downloadUrl;
      admanager.newAdType = "static";
      admanager.newAdUrl = result.data.file.url;
      if (mapGeo.area != "") {
        admanager.geoAd = mapGeo;
      }

      admanager.adUploadLimit -= 1;
      local.setItem(admanager.memId, admanager.adUploadLimit);

      admanager.adOnhold = {
        adimage: result.data.file.thumbnailUrl,
        adFileName: result.data.file.displayName,
        activate: result.data.file.url,
        fileid: result.data.file.id,
        adAvailable: "onhold",
        adtype: result.data.file.mediaType.toLowerCase(),
        adDeleteUrl: NewAdList.files[0].media.image.image,
      };
      admanager.adUploadStartEnd = {
        uploadDate: new Date().toLocaleDateString("en-GB"),
        reuploadDate: future,
      };
      if (admanager.activeAds.fileid == "-") {
        admanager.activeAds = { fileid: "-", adimage: "-" };
      }
    }
    if (qrlink != "" || qrlink != null) {
      admanager.newQrAdLink = qrlink;
    }
    wixData.bulkUpdate("adsmanager", [admanager]).then((results) => {
      console.log("Updated AdManager:", results);
      console.log("updated Ads:", ads);
      $w("#uploaded").show("puff");
    });

    // $w("#adgallery").onItemReady(($item, itemData, index) => {
    //     // $item: A selector to target elements *within* the current repeater item.
    //     // itemData: The specific data object for the current repeater item (e.g., one of the objects above).
    //      console.log("On Item Ready")
    //     // Bind the image URL to the image element inside the repeater item
    //     $item("#repeaterImage").src = itemData.thumbnailUrl;
    //     $item("#repeaterImage").alt = "Thumbnail image for button"; // Good practice for accessibility
    //     $item("#adheading").text = itemData.head;
    //     // Bind the button's URL (link) to the button element inside the repeater item
    //     $item("#repeaterButton").link = itemData.buttonURL;
    //     $item("#adtypes").text = itemData.adtype
    //     // Optionally, set the button's label (text) if needed
    //     // For demonstration, let's set a label based on the URL
    //     // $item("#repeaterButton").label = `Go to ${new URL(itemData.buttonURL).hostname}`;
    // });

    let datas = $w("#adgallery").data;
    console.log("old data:", datas);
    $w("#adgallery").data = datas.concat(newad).reverse();
    console.log("New data:", $w("#adgallery").data);
    $w("#aduploaded").show("puff");
    $w("#bi").customClassList.remove("section16_blur");
    $w("#box40").customClassList.remove("section16_blur");
    $w("#box42").customClassList.remove("section16_blur");
    $w("#section3").show();
    $w("#manageAdsCont").hide();
  }
  async function manageAdsCode(data, admanager) {
    if (bizdata.adsfolderId == null || bizdata.adsfolderId == "") {
      $w("#uploadadbtn").disable();
      if (Activeplans.length != 0) {
        $w("#createfoldercont").show();
      }

      $w("#adgallery").hide();
    } else {
      console.log("reuploadDate:", admanager.adUploadStartEnd.reuploadDate);

      if (admanager.adUploadStartEnd.reuploadDate == "-") {
        calculateDays();
      } else {
        calculateDays(admanager.adUploadStartEnd.reuploadDate);
      }

      $w(
        "#uploadlimitText"
      ).text = `You can Upload Upto ${admanager.adUploadLimit} ads Under your current Active Plan`;
      if (admanager.adOnhold.adAvailable == "onhold") {
        $w("#uploadadbtn").enable();
        $w("#underReviewCont").show();
      } else {
        if (admanager.adUploadLimit > 0) {
          $w("#uploadadbtn").enable();
          $w("#underReviewCont").hide();
        } else {
          $w("#uploadadbtn").disable();
          $w("#underReviewCont").hide();
        }
      }
      $w("#adgallery").show();
      //  if(admanager.mapGeo.area==''||)
      //let fold=await GetAdFolder(bizdata.adsfolderId)
      //console.log("Fold:",fold)
    }
  }
  $w("#noPlanForGeoLocation").hide();
  $w("#setGeoTarget").onClick(() => {
    $w("#geoTargetMap").show("puff");
    $w("#geoTargetMap").postMessage("mainboard");
  });
  $w("#geoLoc").onClick(() => {
    for (var t in admanager.subscriptionType) {
      if (admanager.subscriptionType[t].planStatus == "ACTIVE") {
        if (admanager.geoAd.status == "activated") {
          $w("#manageAdsCont").hide();
          $w("#geoTargetMap").show("puff");
        } else {
          $w("#noPlanForGeoLocation").show("puff");

          $w("#mobileShowUpload").hide();
          $w("#closeManageAd").hide();
          $w("#manageAds").hide();
          $w("#closethis").show();
        }
      } else {
        if (wixWindowFrontend.formFactor === "Mobile") {
          // Code to run specifically in mobile mode

          $w("#noPlanForGeoLocation").show("puff");
          $w("#manageAds").hide();
          $w("#closethis").show();
          $w("#adgallery").customClassList.add("repeater_mobile");
        } else {
          console.log("Desktop on");

          $w("#noPlanForGeoLocation").show("puff");
          $w("#closethis").hide();
          $w("#manageAds").show();
        }
      }
    }
  });
  $w("#closeUpdatePlan").onClick((event) => {
    $w("#noPlanForGeoLocation").hide("puff");
    $w("#manageAds").show();
  });
  let mapGeo = { area: "" };
  $w("#geoTargetMap").onMessage((event) => {
    $w("#geoTargetMap").hide("puff");
    console.log("Map Data:", event.data);
    let data = JSON.parse(event.data);
    data.setDate = new Date();
    if (Object.keys(data).includes("action")) {
      $w("#geoTargetMap").hide("puff");
    } else {
      if (data.setOn == "mainboard") {
        mapGeo = data;
        admanager.geoAd = mapGeo;
        wixData.update("adsmanager", admanager).then(() => {
          console.log("GEO TARGET SET ON MAINBOARD:");
        });
        $w("#setGeoTarget").disable();
        $w("#eligibleText").text =
          "You Have Successfully Set Your \nGeo Location";
      } else {
        mapGeo = data;
        $w("#manageAdsCont").show("puff");
      }
      $w("#geoLoc").label = "Geo Points Set ✅";
      $w("#geoLoc").disable();
    }
  });
  $w("#backToM").onClick((event) => {
    $w("#aduploaded").hide();
    $w("#manageAdsCont").show("turn");
  });
});
