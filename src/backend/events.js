       // Place this code in the events.js file
// of your site's Backend section.
import {
  publishAdAgain,
  getScheduledAds,
  switchAd,
  scheduleAd,
  terminalGroupStatus,
  getGPSInfoSingle,
} from "backend/colorlightbackend.web";
import { invalidateCache, invalidateCacheV2 } from "backend/blinkanalytics.web";
import { authentication, currentMember } from "wix-members-backend";
import wixData from "wix-data";
import { triggeredEmails } from "wix-crm-backend";
import { deletePlayersPlaylist } from "backend/colorlightbackend.web";
export function wixMediaManager_onFileUploaded(event) {
  let allFileInfo = event.fileInfo;
  let fileUrl = event.fileInfo.fileUrl;
  let mediaHeight = event.fileInfo.height;
  console.log(allFileInfo, fileUrl, mediaHeight);
}
// Place this code in the events.js file
// of your site's Backend section.

export function wixMediaManager_onVideoTranscoded(event) {
  let videoFileInfo = event.fileInfo;
  let fileUrl = event.fileInfo.fileUrl;
  let height = event.fileInfo.height;
  console.log(videoFileInfo, fileUrl, height);
}

//on Order Ended
export function wixPricingPlans_onOrderEnded(event) {
  const orderId = event.data.order._id;
  const eventId = event.metadata.id;
  const eventTime = event.metadata.eventTime;
  console.log("Order Ended:", event);
}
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

export async function wixPricingPlans_onOrderCanceled(event) {
  const orderId = event.data.order._id;
  const eventId = event.metadata.id;
  const eventTime = event.metadata.eventTime;
  let member = event.data.order.buyer["memberId"];
  let scr = await wixData
    .query("ScreenActivity")
    .eq("terminalGroupName", "edinburgh")
    .find();
  let screens = scr.items;
  console.log("On Subscription Finally Canceled:", event.data);
  let invalidate = await invalidateCache();
  console.log("Invalidating:", invalidate);

  try {
    let ads = await wixData.query("adsmanager").eq("memId", member).find();
    console.log(ads.items[0]);
    let adsn = ads.items[0];
    let subArr = adsn.subscriptionType;
    console.log("Before Plan Cancel:", subArr);
    let remainPlans = subArr.filter((ob) => {
      if (
        ob.planId == event.data.order.planId &&
        ob.orderId == event.data.order._id
      ) {
        return false;
      } else {
        return true;
      }
    });

    console.log("After Plan Cancel:", remainPlans);

    adsn.subscriptionType = remainPlans.slice();
    adsn.geoAd.status = "deactivated";
    if (remainPlans.length == 0) {
      adsn.subscribed = undefined;
    } else {
      adsn.subscribed = true;
    }

    console.log("Cancellation Successfull:", adsn);

    if (adsn.subscriptionType.length == 0) {
      for (var s in screens) {
        let sc = screens[s];
        let groupId = sc.groupId;
        let scArray = sc.terminalIds;
        console.log(scArray, groupId);

        if (adsn.activeAds.adAvailable != "-") {
         deletePlayersPlaylist(
            adsn.activeAds.adIdOnCloud,
            scArray
          ).then((del)=>{
            console.log("Deleting Ad On PLayer After Plan Cancelled:", del);
          });
          
          let scheduledAds = await getScheduledAds(groupId);
          console.log("Scheduled Ads:", scheduledAds);

          let allSchedule = [];
          if (scheduledAds.status == 200) {
            let scheduledProgs =
              scheduledAds.data[String(groupId)].schedules.contentsSchedule;
            let filteredScheduled = scheduledProgs.filter((obj) => {
              console.log("Head:", adsn.bussinessName);
              console.log("Vsn For:", obj.operation.vsn);
              if (obj.operation.vsn.includes(adsn.bussinessName)) {
                console.log("Found Head:", obj);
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
            console.log("Schedule For Future Save:", filteredScheduled);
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
              programId: adsn.activeAds.adIdOnCloud,
              programPlayForm: 0,
            };
            adsn.activeAds.scheduleBackup = tobe;
            console.log("Filtered Scheduled:", tobe);
            // allSchedule.push(tobe);

            console.log("All ADs Ready For Scheduling:", allSchedule);
            await scheduleAd(groupId, allSchedule);
          }
        }

        //Cancel Schedule Ad
      }
    }
    adsn.currentPlanName = "-";
    adsn.adUploadLimit=-1
    wixData.update("adsmanager", adsn).then((up) => {
      console.log("Plan Cancelled SUccesfull:", orderId);

      //Wix Email will be Triggered for Re-Subscribing Request for CLient

      //triggeredemail

      //...
      triggeredEmails.emailMember("VBUMqje", adsn.memId).then((mail) => {
        console.log("Plan Cancelled Mail Sent:", mail);
      });
    });
  } catch (err) {
    console.log(err);
    console.log("Something Wrong In onOrderCanceled event");
  }
}
export async function wixPricingPlans_onOrderAutoRenewCanceled(event) {
  const orderId = event.data.order._id;
  const eventId = event.metadata.id;
  const eventTime = event.metadata.eventTime;
  console.log("Order Auto Renew Cancelled:", event);

  let member = event.data.order.buyer["memberId"];

  console.log(event.data);

  let ads = await wixData.query("adsmanager").eq("memId", member).find();
  console.log(ads.items[0]);
  let adsn = ads.items[0];
  //Always use slice in array or structuredClone(Obj) for object to create New Copy
  //while passing array or obj to other variable for future use
  //it will save our so much time from Unexpected Bugs
  let subArr = adsn.subscriptionType.slice();
  for (var i in subArr) {
    console.log("Auto Renew Cancel For:", subArr[i]);
    if (
      subArr[i].planId == event.data.order.planId &&
      subArr[i].orderId == orderId
    ) {
      let obj = {
        orderId: orderId,
        planId: event.data.order.planId,
        subId: event.data.order.subscriptionId,
        subType: event.data.order.planName,
        subPrice: event.data.order.planPrice,
        planStatus: event.data.order.statusNew,
        subStartDate: event.data.order.startDate,
        isCancelRequested: "yes",
        subEndDate: event.data.order.endDate,
        subRenewedOn: "Cancelled",
        lastUpdate: event.data.order["_updatedDate"],
        adLimit:subArr[i].adLimit,
        adFixPlaybackTimeWeek:subArr[i].adFixPlaybackTimeWeek,
        adFixPlaybackTimeDay: subArr[i].adFixPlaybackTimeDay,
        adFixPlay: subArr[i].adFixPlay

      };
      subArr[i] = obj;
    }
  }
  adsn.subscriptionType = subArr;
  adsn.subscribed = true;
  console.log("Subscribed Successfull:", adsn);
  wixData.update("adsmanager", adsn).then((up) => {
    console.log("Plan AUtO RE-NEW Cancelled SUccesfull:", orderId);
  });
}

//on Ordeer Created
export function wixPricingPlans_onOrderCreated(event) {
  const orderId = event.entity._id;
  const eventId = event.metadata.id;
  const eventTime = event.metadata.eventTime;

  console.log("On Order Created:", event);
}
//onPlan Purchased
export async function wixPricingPlans_onOrderPurchased(event) {
  // await invalidateCacheV2();
  // console.log("After Invalidating");
  console.log("Listen You Ass Hole");
  const orderId = event.data.order._id;
  const eventId = event.metadata.id;
  const eventTime = event.metadata.eventTime;
  console.log("OrderId After Purchased:", orderId);
  let member = event.data.order.buyer["memberId"];
  let scr = await wixData
    .query("ScreenActivity")
    .eq("terminalGroupName", "edinburgh")
    .find();
  let screens = scr.items;
  console.log(event.data);
  console.log("Purchased By Memebr:", member);

  let ads = await wixData
    .query("adsmanager")
    .eq("memId", member)
    .find({ suppressAuth: true });
  console.log(ads.items[0]);
  let adsn = ads.items[0];
  let adFixPlaybackTimeDay = 0;
  let adFixPlaybackTimeWeek = 0;
  let adFixPlays = 0;
  //Always use SLiceor another array copy method to not affecting
  //Orginal Array
  let subtypes = adsn.subscriptionType.slice();

  let adUploadLimit = 0;
  let geoAdStatus = {};
  if (adsn.adUploadLimit == -1) {
    if (event.data.order.planName.includes("Standard Plan")) {
      geoAdStatus = {
        status: "deactivated",
        points: [],
        area: "",
        preferLoc: "",
      };
      adFixPlays = 130;
      adFixPlaybackTimeDay = 38000;
      adFixPlaybackTimeWeek = 266000;
      adUploadLimit = 2;
    } else if (event.data.order.planName.includes("Growth Plan")) {
      geoAdStatus = {
        status: "activated",
        points: [],
        area: "",
        preferLoc: "",
      };
      adFixPlays = 250;
      adFixPlaybackTimeDay = 45000;
      adFixPlaybackTimeWeek = 315000;
      adUploadLimit = 5;
    } else if (event.data.order.planName.includes("Event Plan")) {
      adFixPlays = 110;
      geoAdStatus = {
        status: "activated",
        points: [],
        area: "",
        preferLoc: "",
      };
      //Will decide based on scenario
      //in Second
      adFixPlays = 250;
      adFixPlaybackTimeDay = 60000;
      adFixPlaybackTimeWeek = 350000;
      adUploadLimit = 10;
    } else if (event.data.order.planName.includes("Free")) {
      geoAdStatus = {
        status: "deactivated",
        points: [],
        area: "",
        preferLoc: "",
      };
      adUploadLimit = 2;
      adFixPlaybackTimeDay = 500;
      adFixPlaybackTimeWeek = 3500;
    }
  } else {
    adUploadLimit = adsn.adUploadLimit;
  }

  const subscriptionType = {
    orderId: orderId,
    planId: event.data.order.planId,
    subId: event.data.order.subscriptionId,
    subType: event.data.order.planName,
    subPrice: event.data.order.planPrice,
    planStatus: event.data.order.statusNew,
    subStartDate: event.data.order.startDate,
    adFixPlay: adFixPlays,
    adFixPlaybackTimeDay: adFixPlaybackTimeDay,
    adFixPlaybackTimeWeek: adFixPlaybackTimeWeek,
    isCancelRequested: "no",

    subRenewedOn: event.data.order.currentCycle.startedDate,
    subEndDate: event.data.order.currentCycle.endedDate,
    lastUpdate: event.data.order["_updatedDate"],
    adLimit: adUploadLimit,
  };
  adsn.currentPlanName = event.data.order.planName;
  console.log("Before Each And Everything:", subtypes);
  subtypes.unshift(subscriptionType);
  console.log("Before Everything:", adsn.subscriptionType);
  if (adsn.subscriptionType.length == 0) {
    adsn.adUploadLimit = adUploadLimit;
    adsn.subscriptionType = subtypes;
    adsn.subscribed = true;
    adsn.geoAd = geoAdStatus;
    adsn.subsPurchased += Number(event.data.order.planPrice);
    for (var s in screens) {
      let sc = screens[s];
      let groupId = sc.groupId;
      let scArray = sc.terminalIds;
      console.log(scArray, groupId);

      console.log("Subscribed Successfullyyyyy:", adsn);
      console.log("Ad AVailable:", adsn.activeAds.adAvailable);
      if (adsn.activeAds.adAvailable != "-") {
        console.log("Callsed");
        // let published = await publishAdAgain(
        //   adsn.activeAds.adIdOnCloud,
        //   scArray,
        //   groupId
        // );
        // let del = await deletePlayersPlaylist(
        //   adsn.activeAds.adIdOnCloud,
        //   scArray
        // );
        // console.log("Publshing Status:", published);

        console.log("Scheduling ads Again After Re-Purchasing Plan");
        let scheduledAds = await getScheduledAds(groupId);
        console.log("Scheduled Ads:", scheduledAds);

        let allSchedule = [];
        if (scheduledAds.status == 200) {
          let scheduledProgs =
            scheduledAds.data[String(groupId)].schedules.contentsSchedule;
          let filteredScheduled = scheduledProgs.filter((obj) => {
            console.log("Head:", adsn.bussinessName);
            if (obj.operation.vsn.includes(adsn.bussinessName)) {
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

          //Allready SCheduled Ad Retrieve
          let tobe = adsn.activeAds.scheduleBackup;

          console.log("Filtered Scheduled:", tobe);
          allSchedule.push(tobe);

          console.log("All ADs Ready For Scheduling:", allSchedule);
          await scheduleAd(groupId, allSchedule);
        }
      }

      //Cancel Schedule Ad
    }
  } else {
    adsn.adUploadLimit = adUploadLimit;
    adsn.subscriptionType = subtypes;
    adsn.subscribed = true;
    adsn.geoAd = geoAdStatus;
    adsn.subsPurchased += Number(event.data.order.planPrice);

    console.log("Subscribed Successfull:", adsn);
  }

  await wixData.update("adsmanager", adsn);
  console.log("Plan Purchased SUccesfull:", orderId);

  let mail = await triggeredEmails.emailMember("VJsW9tb", adsn.memId, {
    variables: {
      planName: event.data.order.planName,
      price: String(event.data.order.price),
      date: event.data.order.currentCycle.startedDate,
      endDate: event.data.order.currentCycle.endedDate,
      SITE_URL: "https://www.blinkbag.com/onlybiz/" + adsn.clientName,
    },
  });
  console.log("Mail Sent for purchased", mail);
  //Wix Email will be Triggered for Re-Subscribing Request for CLient

  //triggeredemail
}

//For member Updating
export async function wixMembers_onMemberUpdated(event) {
  const memberUpdateDate = event.entity._updatedDate;
  const updateEventId = event.metadata.id;
  console.log("Metadata:", event.metadata);
  console.log("Member updated", event.entity);

  let changeable = await wixData
    .query("BusinessAccounts")
    .eq("memId", event.entity._id)
    .find();
  let adma = await wixData
    .query("adsmanager")
    .eq("memId", event.entity._id)
    .find();
  console.log("Chageables:", changeable);
  let data = changeable.items[0];
  let adman = adma.items[0];
  console.log("Admans:", adman);
  let name = data.businessName;
  let email = data.email;
  let phone = data.phoneNumber;
  if (
    name == event.entity.contact.firstName &&
    email == event.entity.loginEmail &&
    phone == event.entity.contact.phones[0]
  ) {
    console.log("NO Update Needed");
  } else {
    data.businessName = event.entity.contact.firstName;
    data.email = event.entity.loginEmail;
    data.phone = event.entity.contact.phones[0];
    adman.email = event.entity.loginEmail;
    adman.phone = event.entity.contact.phones[0];
    adman.bussinessName = event.entity.contact.firstName;
    wixData.bulkUpdate("adsmanager", [adman]).then(() => {
      console.log("Update Changes in Admanager");
    });
    let updated = await wixData.bulkUpdate("BusinessAccounts", [data]);
    console.log("Updated BussinessAccounts:", updated);
  }
}
export async function wixPricingPlans_onOrderCycleStarted(event) {
  const orderId = event.data.order._id;
  const wixPayId = event.data.transactionId;
  const eventId = event.metadata.id;
  const eventTime = event.metadata.eventTime;
  try {
    console.log("Plan One Cycle COmpleted Starting New One:");
    console.log("Order-Summary:", event.data);
    let member = event.data.order.buyer["memberId"];

    console.log("Cycle Number:", event.data.cycleNumber);

    let ads = await wixData.query("adsmanager").eq("memId", member).find();
    console.log(ads.items[0]);
    let adsn = ads.items[0];

    if (event.data.cycleNumber != 1) {
      let subArr = adsn.subscriptionType;
      for (var i in subArr) {
        if (subArr[i].planId == event.data.order.planId) {
          let obj = {
            orderId: orderId,
            planId: event.data.order.planId,
            subId: event.data.order.subscriptionId,
            subType: event.data.order.planName,
            subPrice: event.data.order.planPrice,
            planStatus: event.data.order.statusNew,
            subStartDate: event.data.order.startDate,
            isCancelRequested: "No",
            adFixPlay: subArr[i].adFixPlays,
            adFixPlaybackTimeDay: subArr[i].adFixPlaybackTimeDay,
            adFixPlaybackTimeWeek: subArr[i].adFixPlaybackTimeWeek,
            subRenewedOn: event.data.order.currentCycle.startedDate,
            subEndDate: event.data.order.currentCycle.endedDate,
            lastUpdate: event.data.order["_updatedDate"],
            adLimit: subArr[i].adUploadLimit,
          };
          subArr[i] = obj;
        }
      }
      adsn.subscriptionType = subArr;
      adsn.subscribed = true;
      adsn.subsPurchased += Number(event.data.order.planPrice);
      console.log("Subscribed Successfull:", adsn);
      wixData.update("adsmanager", adsn).then(async (up) => {
        console.log("Purchased Re-Newed SUccesfull:", orderId);

        //Wix Triggered Email For Plan Renew
        let mail = await triggeredEmails.emailMember("VJsW9tb", adsn.memId, {
          variables: {
            planName: event.data.order.planName,
            price:String( event.data.order.price),
            date: event.data.order.currentCycle.startedDate,
            endDate: event.data.order.currentCycle.endedDate,
            SITE_URL: "https://www.blinkbag.com/onlybiz/" + adsn.clientName,
          },
        });
        console.log("Mail Sent for ReOrder Cycle-Purchased", mail);
       
      });
    } else {
      console.log(
        " Plan Cycle Started No Change Need,On plan Purchased run First"
      );
    }
  } catch (err) {
    console.log(err);
    console.log("Wix On OrderCycleStarted Error:", err);
  }
}
export function wixPricingPlans_onOrderResumed(event) {
  const orderId = event.data.order._id;
  const eventId = event.metadata.id;
  const eventTime = event.metadata.eventTime;

  console.log("Order Resumed:", event.data);
}
export function wixPricingPlans_onOrderPaused(event) {
  const orderId = event.data.order._id;
  const eventId = event.metadata.id;
  const eventTime = event.metadata.eventTime;
  console.log("Plan Paused:", event.data);
}
export function wixPricingPlans_onOrderUpdated(event) {
  const orderId = event.entity._id;
  const eventId = event.metadata.id;
  const eventTime = event.metadata.eventTime;

  console.log("Order Updated :", event.entity);
}
/*  Full event object:
 *  {
 *    "fileInfo": {
 *      "mediaType": "image",
 *      "height": 300,
 *      "sourceUrl": "https://somedomain.com/img/original-name.jpg",
 *      "mimeType": "image/jpeg",
 *      "hash": "Ew00kXbu4Zt33rzjcWa6Ng==",
 *      "opStatus": "READY",
 *      "labels": [
 *        "Blue",
 *        "Butterfly",
 *        "Turquoise"
 *      ],
 *     "fileUrl": "wix:image://v1/f6c0f9_tg439f4475a749e181dd14407fdbd37e~mv2.jpg/original-name.jpg#originWidth=300&originHeight=300",
 *     "originalFileName": "original-name.jpg",
 *     "sizeInBytes": 51085,
 *     "isPrivate": false,
 *     "width": 300,
 *     "iconUrl": "wix:image://v1/f6c0f9_tg439f4475a749e181dd14407fdbd37e~mv2.jpg/original-name.jpg#originWidth=300&originHeight=300",
 *     "parentFolderId": "2bf470f5be194b319cdb2fvbu3278ff9"
 *    },
 *    context: {
 *      someKey1: "someValue1",
 *      someKey2: "someValue2"
 *    }
 *  }
 */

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
    console.log("Time is before 1:00 AM. Adjusting target to previous day:", adjustedDate.toDateString());
  } else {
    console.log("Time is 1:00 AM or later. Proceeding with current date.");
  }
  
  let totalImpressions = 0;
  
  // Get current day of the week from the adjusted date
  const currentDay = adjustedDate.getDay();
  console.log("Target Day of Week (0=Sun, 1=Mon...6=Sat):", currentDay);
  
  // Calculate how many days have passed since Monday. 
  const daysSinceMonday = currentDay === 0 ? 6 : currentDay - 1;
  console.log(`Days passed since Monday: ${daysSinceMonday} (Loop will run ${daysSinceMonday + 1} times)`);

  console.log("--- Starting Daily Generation Loop ---");
  
  // Loop through every day from Monday up to the adjusted target date
  for (let i = 0; i <= daysSinceMonday; i++) {
    const loopDate = new Date(adjustedDate);
    loopDate.setDate(adjustedDate.getDate() - daysSinceMonday + i);
    
    const loopDayOfWeek = loopDate.getDay();
    const formattedDate = loopDate.toDateString();
    console.log(`\n[Iteration ${i}] Processing Date: ${formattedDate} (Day: ${loopDayOfWeek})`);
    
    let dailyImpressions = 0;

    // Condition 1: Fringe Festival takes highest priority
    if (isFringeFestival(loopDate)) {
      dailyImpressions = getRandomInt(4000, 8000);
      console.log(`-> Condition Met: Fringe Festival! Generated: ${dailyImpressions}`);
    } 
    // Condition 2: Weekends (Saturday = 6, Sunday = 0)
    else if (loopDayOfWeek === 6 || loopDayOfWeek === 0) {
      dailyImpressions = getRandomInt(2500, 4000);
      console.log(`-> Condition Met: Weekend. Generated: ${dailyImpressions}`);
    } 
    // Condition 3: Normal Weekdays (Mon - Fri)
    else {
      dailyImpressions = getRandomInt(1000, 2200);
      console.log(`-> Condition Met: Normal Weekday. Generated: ${dailyImpressions}`);
    }

    // Add today's simulated impressions to the weekly total
    totalImpressions += dailyImpressions;
    console.log(`-> Running Weekly Total: ${totalImpressions}`);
  }

  console.log("\n--- Calculation Complete ---");
  console.log("Final Total Impressions to Return:", totalImpressions);
  console.log("----------------------------------------------\n");
  
  return totalImpressions;
}
// export function generateReportWeekly(){
//   let impression=calculateWeeklyImpressions(new Date())

//   wixData.query("adsmanager")
// }