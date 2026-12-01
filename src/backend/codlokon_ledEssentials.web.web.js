import { Permissions, webMethod } from "wix-web-module";
import { fetch } from "wix-fetch";
import wixData from "wix-data";

import wixSecretsBackend from "wix-secrets-backend";
import { on } from "events";
import { authentication, currentMember } from "wix-members-backend";
const secretAdmin = webMethod(Permissions.Admin, async () => {
  const secret = await wixSecretsBackend.getSecret("uk_screen_token");
  console.log("Secret Gotted:", secret);
  return secret;
});


const secretCloudOperator = webMethod(Permissions.SiteMember, async () => {
  const secret = await wixSecretsBackend.getSecret("clk_sc_url");
  return secret;
});

//Switch Playlist on Terminal by Riders
export const switchAd = webMethod(
  Permissions.SiteMember,
  async (role, terminalID, adIdOnCLoud, Playvsn) => {
    let sec = await secretAdmin();
    if (role == "BagBearer") {
      const data = {
        post: terminalID.toString(),

        metadata: {
          act_url: `api/vsns/sources/internet/vsns/${Playvsn}/activated`,
          act_method: 2,
        },
        content: '{"command":""}',
      };
      let fetchOptions = {
        method: "post",
        headers: {
          "Content-Type": "application/json",
          Authorization: sec,
        },
        body: JSON.stringify(data),
      };
      const response = await fetch(
        url("clk_sc_url")+"/wp-json/wp/v2/comments",
        fetchOptions
      );
      if (response.ok) {
        const json = await response.json();
        console.log("Switched Programe:", json);
        return json;
      } else {
        return Promise.reject("Fetch did not succeed SwitchAd");
      }
    }
  }
);

export const getPlaylistList = webMethod(Permissions.Admin, async () => {
  let sec = await secretAdmin();
  console.log("Secrets In Playlist:", sec);
  let fetchOptions = {
    method: "get",
    headers: {
      "Content-Type": "application/json",
      Authorization: sec,
    },
  };
  const response = await fetch(
    url("clk_sc_url")+"/wp-json/wp/v2/programs",
    fetchOptions
  );
  if (response.ok) {
    const json = await response.json();
    console.log("Programes:", json);
    return json;
  } else {
    return Promise.reject("Fetch did not succeed");
  }
});

export const getAdsList = webMethod(Permissions.Admin, async () => {
  let fetchOptions = {
    method: "get",
    headers: {
      "Content-Type": "application/json",
      Authorization: await secretAdmin(),
    },
  };
  const response = await fetch(
    url("clk_sc_url")+"/wp-json/wp/v2/media?flag=filter",
    fetchOptions
  );
  if (response.ok) {
    const json = await response.json();
    console.log("Ads:", json);
    return json;
  } else {
    return Promise.reject("Fetch did not succeed");
  }
});

// export const adPlayTime = webMethod(
//   Permissions.SiteMember,

//   async (terminals, startTime, endTime) => {
//     let jsons = [];

//     console.time("Start Playback Function Time")
//     for (var t in terminals) {
//       let fetchOptions = {
//         method: "post",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: await secretAdmin(),
//         },
//         body: JSON.stringify({
//           terminalId: terminals[t],
//           startTime: startTime,
//           endTime: endTime,
//         }),
//       };
//       const response = await fetch(
//         "url("clk_sc_url")+"/wp-json/led/v3/statistic/media/playTimes",
//         fetchOptions
//       );
//       if (response.ok) {
//         const json = await response.json();
//         console.log("Play Time For Ads:", json);
//         jsons.unshift(json);
//       } else {
//         return Promise.reject("Fetch did not succeed AdPlaytime");
//       }
//     }
//     console.timeEnd("Ending Playback Function Time:")
//     return jsons;
//   }
// );
export const adPlayTime = webMethod(
  Permissions.SiteMember, // Keep whatever permissions you are currently using
  async (terminals, startTime, endTime) => {
    console.time("Ending Playback Function Time:");

    // 1. Get the admin token once, rather than 21 times, to save time
    const authToken = await secretAdmin();

    // 2. Map over your array [6131287, 6131288...] to create parallel fetch requests
    const fetchPromises = terminals.map(async (terminalId) => {
      let fetchOptions = {
        method: "POST", // Assumed POST based on your body payload
        headers: {
          "Content-Type": "application/json",
          Authorization: authToken,
        },
        body: JSON.stringify({
          terminalId: terminalId, // Inserts the current ID from the array
          startTime: startTime,
          endTime: endTime,
        }),
      };

      const response = await fetch(
        url("clk_sc_url")+"/wp-json/led/v3/statistic/media/playTimes",
        fetchOptions
      );

      if (response.ok) {
        return await response.json();
      } else {
        console.error(`Fetch failed for terminal: ${terminalId}`);
        return null; // Return null so one failed screen doesn't crash the rest
      }
    });
    console.log("Promises:", fetchPromises);
    // 3. Wait for ALL 21+ requests to finish simultaneously
    const results = await Promise.all(fetchPromises);

    // 4. Filter out any failed (null) requests and keep the valid data
    const jsons = results.filter((json) => json !== null);
    console.log("All Playtimes:", jsons);
    console.timeEnd("Ending Playback Function Time:");
    return jsons;
  }
);
export const getGPSInfoSingle = webMethod(
  Permissions.Admin,
  async (terminalId) => {
    let fetchOptions = {
      method: "post",
      headers: {
        "Content-Type": "application/json",
        Authorization: await secretAdmin(),
      },
      body: JSON.stringify({ terminalId: terminalId }),
    };
    const response = await fetch(
      url("clk_sc_url")+"/wp-json/led/v3/monitor/query/latest/single",
      fetchOptions
    );

    if (response.ok) {
      const json = await response.json();
      console.log("Terminals GPS info:", json);
      return json;
    } else {
      return Promise.reject("Fetch did not succeed");
    }
  }
);

//Delete Playlist From Player
export const deletePlayersPlaylist = webMethod(
  Permissions.SiteMember,
  async (programId, terminalID) => {
    let json = {};
    let secid = await secretAdmin();
    let fetchOptions = {
      method: "delete",
      headers: {
        "Content-Type": "application/json",
        Authorization: secid,
      },
    };

    let tidx = "";
    const deletePromises = terminalID.map(async (tid) => {
      console.log("Terminals:", tid);
      tidx = tid;
      const response = await fetch(
        url("clk_sc_url")+`/wp-json/wp/v2/programPublishRecords?terminalIds=${tid}&programId=${programId}`,
        fetchOptions
      );

      if (response.ok) {
        return await response.json();
      } else {
        console.error(
          `Delete Playlist Fetch did not succeed for terminal ${tid}`
        );
      }
    });

    try {
      console.log("Delete Promises:", deletePromises);
      // 3. Await all promises simultaneously using Promise.all
      const results = await Promise.all(deletePromises);
      const jsons = results.filter((json) => json !== null);
      console.log("Responses For Deleting Playlist From Player: ", jsons);

      console.timeEnd("Ending Deleting Function Time:");

      // Note: This now returns an array of JSON responses, rather than just the last one
      return jsons;
    } catch (error) {
      console.error("Deletion process failed:", error);
      return Promise.reject(error.message);
    }
  }
);
export const deletePlaylistOnBoth = webMethod(
  Permissions.SiteMember,
  async (programId) => {
    let json = { program_ids: [programId] };
    let fetchOptions = {
      method: "post",
      headers: {
        "Content-Type": "application/json",
        Authorization: await secretAdmin(),
      },
      body: JSON.stringify(json),
    };
    const response = await fetch(
      url("clk_sc_url")+"/wp-json/wp/v2/programs/delprograms",
      fetchOptions
    );
    console.log(response.status, response.ok);

    if (response.ok) {
      const json = await response.json();
      console.log("Response For Deleting Playlist:", json);
      return json;
    } else {
      return Promise.reject("Fetch did not succeed");
    }
  }
);
// In backend/terminalStatus.js

export const publishAdAgain = webMethod(
  Permissions.SiteMember,
  async (programId, terminalIDArray, terminalGroupId) => {
    let fetchOptions = {
      method: "put",
      headers: {
        "Content-Type": "application/json",
        Authorization: await secretAdmin(),
      },
      body: JSON.stringify({
        what: "assign_program_to_terminal_group",
        to: {
          terminals_groups: [
            {
              all: true,
              id: terminalGroupId,
              terminals: terminalIDArray,
            },
          ],
        },
      }),
    };
    const response = await fetch(
      url("clk_sc_url")+`/wp-json/wp/v2/programs/${programId}?flag=terminalgroup`,
      fetchOptions
    );
    if (response.ok) {
      const json = await response.json();
      console.log("Program Published On terminal:", json);
      return json;
    } else {
      return Promise.reject("Fetch did not succeed");
    }
  }
);

//Ad Scheduling Using API
export const getScheduledAds = webMethod(Permissions.SiteMember, async (tg) => {
  let fetchOptions = {
    method: "get",
    headers: {
      "Content-Type": "application/json",
      Authorization: await secretAdmin(),
    },
    body: JSON.stringify({ terminalId: tg }),
  };
  const response = await fetch(
    url("clk_sc_url")+"/wp-json/wp/v3/schedules/terminalGroupSchedules?terminalGroupIds=" +
      tg,
    fetchOptions
  );
  if (response.ok) {
    const json = await response.json();
    console.log("Scheduled Programs Info:", json);
    return json;
  } else {
    return Promise.reject("Fetch did not succeed");
  }
});
const url=webMethod(Permissions.Admin,async(urlx)=>{
  let url=await wixSecretsBackend.getSecret(urlx)
  return url
})
export const scheduleAd = webMethod(
  Permissions.SiteMember,
  async (tg, data) => {
    let fullBody = {
      terminalGroupId: tg,
      toChildren: false,
      programSchedules: data,
      commandSchedules: [],
    };
    let fetchOptions = {
      method: "put",
      headers: {
        "Content-Type": "application/json",
        Authorization: await secretAdmin(),
      },
      body: JSON.stringify(fullBody),
    };
    const response = await fetch(
      url("clk_sc_url")+"/wp-json/wp/v2/terminalgroup/simplifiedSchedule",
      fetchOptions
    );
    if (response.ok) {
      const json = await response.json();
      console.log("Apply Schedule Programs:", json);
      return json;
    } else {
      return Promise.reject("Fetch did not succeed");
    }
  }
);
import { triggeredEmails } from "wix-crm-backend";
import { members } from "wix-members-backend";

export async function checkTerminalStatus() {
  // Replace this with your actual logic to check terminal status

  let date = Date.now() - 10000;
  console.log(
    "scheduler jobs running for session:",
    date.toLocaleString("en-CA")
  );
  let terGroups = [
    { name: "edinburge", id: "12549" },
    { name: "home", id: "15382" },
  ];

  for (var i in terGroups) {
    const terminals = await terminalGroupStatus(terGroups[i].id, date); // Assume this function returns an array of terminal statuses
    console.log("terminals scheduling updated :", terminals);
    // const offlineTerminals = terminals.filter(terminal => terminal.status === 'offline');

    sendEmailToAdmins(terminals, terGroups[i].name);
  }
}

async function sendEmailToAdmins(offlineTerminals, group) {
  const emailId = ""; // Replace with your triggered email ID
  // const recipient = "admin@example.com"; // Replace with the admin's email address
  const member = await currentMember.getMember();
  let scOff = offlineTerminals[1].inactives;
  let scOn = offlineTerminals[1].actives;
  const total = offlineTerminals[1].total;
  try {
    triggeredEmails
      .emailMember("----", member._id, {
        variables: {
          scGroup: group,
          scOn: scOn,
          scOff: scOff,
          SITE_URL: "www.blinkbag.com/screendash",
        },
      })
      .then((result) => {
        console.log("ScreenOff Line Email sent successfully");
      });
  } catch (error) {
    console.error("Error sending email:", error);
  }
}
//SCreen Terminal Activities
export const terminalGroupStatus = webMethod(
  Permissions.Admin,
  async (terminalGroupId, latestTimestamp, schedule = false) => {
    let fetchOptions = {
      method: "get",
      headers: {
        "Content-Type": "application/json",
        Authorization: await secretAdmin(),
        "Cache-Control": "no-cache",
      },
    };

    // console.log(latestTimestamp,typeof(1767525470111),typeof(latestTimestamp),latestTimestamp.toString().length,1767525470111)
    const urlx =
      url("clk_sc_url")+"/wp-json/wp/v2/terminalgroup/totalactive/" +
      terminalGroupId +
      "?start_utc=" +
      latestTimestamp;
    //console.log("URL:",url)
    const oNOffCount = await fetch(urlx, fetchOptions);
    const response = await fetch(
      url("clk_sc_url")+"/wp-json/wp/v2/terminalgroup/" +
        terminalGroupId +
        "?schedule=" +
        schedule,
      fetchOptions
    );

    if (response.ok) {
      const json = await response.json();
      const json2 = await oNOffCount.json();
      console.log(oNOffCount.headers);
      console.log("Final URL:", oNOffCount.url);
      console.log("Terminal Status:", json);
      console.log("Total Active ScreenS:", json2);
      return [json, json2];
    } else {
      return Promise.reject("Fetch did not succeed");
    }
  }
);

//Automatic Scheduled Publishing On Adsmanager Function Using Cron Scheduling
export async function AutoPublishAdCron() {
  const playlist = await getPlaylistList();
  console.log("Cron Job All Mighty PlayList:", playlist);
  let adWaitData = await wixData
    .query("adsmanager")
    .eq("adForRej.status", "Waiting")
    .find();

  console.log("AdsWaitData:", adWaitData.items);
  let foundSchAd = [];
  let arr = adWaitData.items;
  if (arr.length != 0) {
    let rep = [];

    let adfiles = playlist.filter((pl) => {
      for (var t in arr) {
        console.log("Arrre:", arr[t], "PlayList:", pl);
        if (pl.title_raw.includes(arr[t].adOnhold.adFileName.split(".")[0])) {
          foundSchAd.push(arr[t]);
          return true;
        }
      }
    });

    console.log("Ad name matched:", adfiles);
    console.log("FoundSchAd:", foundSchAd);
    for (var adf in adfiles) {
      if (adfiles[adf].published_by_schedule == true) {
        let adObj = foundSchAd[adf];
        adObj.activeAds = {
          activate: adObj.newAdUrl,
          adAvailable: "activated",
          adType: adObj.newAdType,
          adimage: adObj.adOnhold.adimage,
          fileid: adObj.adOnhold.fileid,
          adFileName: adObj.adOnhold.adFileName,
          adIdOnCloud: adfiles[adf].id,
          adPlaylistName: adfiles[adf].vsn_name,
          adDeleteUrl: adObj.adOnhold.adDeleteUrl,

          // adfolder: adObj.adOnhold.adfolder,
        };

        let allads = [];
        if (adObj.allAds != undefined) {
          allads = adObj.allAds;
          allads.unshift({
            adType: adObj.newAdType,
            adimage: adObj.adOnhold.adimage,
            fileid: adObj.adOnhold.fileid,
            adFileName: adObj.adOnhold.adFileName,
            adIdOnCloud: adfiles[adf].id,
            adPlaylistName: adfiles[adf].vsn_name,
            adDeleteUrl: adObj.adOnhold.adDeleteUrl,
          });
          adObj.allAds = allads;
        }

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

        adObj.newAdDownloadUrl = "-";
        adObj.newQrAdLink = "-";
        adObj.newAdType = "-";
        adObj.newAdUrl = "-";
        adObj.activeSince = new Date().toString();
        console.log("Finalizing Ads:", adObj);
        rep.push(adObj);
        //Email here
        triggeredEmails
          .emailMember("VJskYTR", adObj.memId, {
            variables: {
              SITE_URL: "https://www.blinkbag.com/onlybiz/" + adObj.clientName,
            },
          })
          .then(() => {
            console.log("Ad Activation Mail Sent");
          });
      }
      console.log("Waitlist obj:", rep);
      wixData.bulkUpdate("adsmanager", rep).then((obj) => {
        console.log("Updated Ads MAnager Scheduled Ads");
      });
    }
  } else {
    console.log("No Ads Waiting For Publish And Scheduling");
  }
}

// Helper function to get the correct Week ID based on the shifted time
// function getShiftedWeekId(shiftedDateObj) {
//   const startDate = new Date(shiftedDateObj.getFullYear(), 0, 1);
//   const days = Math.floor((shiftedDateObj - startDate) / (24 * 60 * 60 * 1000));
//   const weekNumber = Math.ceil((shiftedDateObj.getDay() + 1 + days) / 7);
//   return `${shiftedDateObj.getFullYear()}-W${weekNumber}`;
// }
// Helper function to get the correct Week ID based on the shifted time, starting on Tuesday
// function getShiftedWeekId(shiftedDateObj) {
//   // 1. Clone the date so we don't mutate the original object
//   const date = new Date(shiftedDateObj.getTime());

//   // 2. Shift the date back by 2 days.
//   // This makes Tuesday act as day 0 (Sunday) for standard week calculations.
//   date.setDate(date.getDate() - 2);

//   // 3. Get Jan 1st of the adjusted year
//   const startDate = new Date(date.getFullYear(), 0, 1);

//   // 4. Calculate total days passed since Jan 1st
//   const daysPassed = Math.floor((date - startDate) / (24 * 60 * 60 * 1000));

//   // 5. Get the starting day of the week for Jan 1st to offset the math correctly
//   const startDay = startDate.getDay();

//   // 6. Calculate the correct week number
//   const weekNumber = Math.ceil((daysPassed + startDay + 1) / 7);

//   return `${date.getFullYear()}-W${weekNumber}`;
// }
function getShiftedWeekId(shiftedDateObj) {
  // 1. Clone the date so we don't mutate the original object
  const date = new Date(shiftedDateObj.getTime());

  // (No date.setDate shift is needed here anymore because JavaScript automatically starts weeks on Sunday)

  // 2. Get Jan 1st of the current year
  const startDate = new Date(date.getFullYear(), 0, 1);

  // 3. Calculate total days passed since Jan 1st
  // Using Date.UTC prevents bugs caused by Daylight Saving Time transitions
  const daysPassed = Math.floor(
    (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
      Date.UTC(startDate.getFullYear(), 0, 1)) /
      (24 * 60 * 60 * 1000)
  );

  // 4. Get the starting day of the week for Jan 1st
  const startDay = startDate.getDay();
 // const startDay = (startDate.getDay() + 5) % 7;   //FOR TESTING
  // 5. Calculate the correct week number
  const weekNumber = Math.ceil((daysPassed + startDay + 1) / 7);

  return `${date.getFullYear()}-W${weekNumber}`;
}
// export async function logHourlyTerminalStatus() {
//   try {
//     let fetchOptions = {
//       method: "get",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: await secretAdmin(),
//         "Cache-Control": "no-cache",
//       },
//     };
//     // 1. Fetch ALL 20 screens from your source
//     // (Replace this with your actual API call or database query)
//     const response = await fetch(
//       "url("clk_sc_url")+"/wp-json/wp/v2/terminalgroup/12549" +
//         "?schedule=false",
//       fetchOptions
//     );
//     let allTerminals = {};
//     if (response.ok) {
//       allTerminals = await response.json();
//     }

//     console.log("ALL TERMINALS LAST ONLINE:", allTerminals);
//     let terminals = allTerminals["leds"];

//     console.log("Terminals:", terminals);
//     // 2. Calculate the global shifted time ONCE for this hourly run
//     // Subtracting 65 minutes ensures the day AND the week won't reset until after 1:00 AM
//     const now = new Date();
//     const shiftedDateObj = new Date(now.getTime() - 65 * 60 * 1000);
//     const businessDateString = shiftedDateObj.toISOString().split("T")[0];
//     const weekIdString = getShiftedWeekId(shiftedDateObj);

//     // 3. Loop through all 20 screens
//     let records = [];
//     for (var t in terminals) {
//       let currentReportTime = parseInt(
//         terminals[t]._led_latest_report_time,
//         10
//       );

//       // Query the CMS for THIS screen, on THIS shifted date
//       const queryResults = await wixData
//         .query("TerminalDailyStats")
//         .eq("led_id", String(terminals[t].led_id))
//         .find();

//       if (queryResults.items.length > 0) {
//         let record = queryResults.items[0];
//         record.business_date=businessDateString
//         record.week_id=weekIdString
//         // Add elapsed time if active
//         console.log(
//           "For Terminal-",
//           terminals[t].led_name,
//           "--Current Readable report TIme:",
//           new Date(currentReportTime * 1000),
//           "--Previous Report TIme:",
//           new Date(record.last_processed_timestamp * 1000)
//         );

//         console.log(
//           "Current report timee:",
//           currentReportTime,
//           "Previous Report TIme:",
//           record.last_processed_timestamp
//         );
//         const MAX_ALLOWED_GAP_SECONDS = 1500;
//         if (currentReportTime > record.last_processed_timestamp) {
//           const timeDifference =
//             currentReportTime - record.last_processed_timestamp;
//           let activeSeconds = 0;
//           if (timeDifference <= MAX_ALLOWED_GAP_SECONDS) {
//             activeSeconds = timeDifference;
//           } else {
//             console.log(
//               `Connection gap of ${timeDifference}s detected. Assuming terminal was offline.`
//             );
//             activeSeconds = 0;
//           }
//           record.total_active_seconds =
//             (record.total_active_seconds || 0) + activeSeconds;
//           record.last_processed_timestamp = currentReportTime;
//           console.log(
//             "Data Processed:",
//             record.last_processed_timestamp,
//             record.total_active_seconds
//           );
//           await wixData.update("TerminalDailyStats", record);
//         }
//       } else {
//         // Determine baseline from the previous record if it exists
//         const pastRecordQuery = await wixData
//           .query("TerminalDailyStats")
//           .eq("led_id", String(terminals[t].led_id))
//           .descending("_createdDate")
//           .limit(1)
//           .find();

//         let initialActiveSeconds = 0;
//         if (pastRecordQuery.items.length > 0) {
//           const lastKnownTime =
//             pastRecordQuery.items[0].last_processed_timestamp;
//           if (currentReportTime > lastKnownTime) {
//             initialActiveSeconds = currentReportTime - lastKnownTime;
//           }
//         }

//         // Create new day record, tagging it with the correct week_id

//         let newRecord = {
//           ridername: "",
//           terminalName: terminals[t].led_name,
//           led_id: String(terminals[t].led_id),
//           business_date: businessDateString,
//           week_id: weekIdString,
//           total_active_seconds: initialActiveSeconds,
//           last_processed_timestamp: currentReportTime,
//         };
//         await wixData.bulkUpdate("TerminalDailyStats", [newRecord]);
//       }
//     }
//     console.log("Successfully processed all 20 screens.");
//   } catch (error) {
//     console.error("Error logging terminal statuses:", error);
//   }
// }

export async function logHourlyTerminalStatus() {
  try {
    let fetchOptions = {
      method: "get",
      headers: {
        "Content-Type": "application/json",
        Authorization: await secretAdmin(),
        "Cache-Control": "no-cache",
      },
    };
    // 1. Fetch ALL 20 screens from your source
    // (Replace this with your actual API call or database query)
    const response = await fetch(
      url("clk_sc_url")+"/wp-json/wp/v2/terminalgroup/12549" +
        "?schedule=false",
      fetchOptions
    );
    let allTerminals = {};
    if (response.ok) {
      allTerminals = await response.json();
    }
    let terminals = allTerminals["leds"];
    console.log("All Terminals:", terminals);

    // 1. Calculate the global shifted time ONCE for this hourly run
    // Subtracting 65 minutes ensures the day AND the week won't reset until after 1:00 AM
    //     const now = new Date();
    // const edinburghTimeStr = now.toLocaleString("en-US", { timeZone: "Europe/London" });
    // const edinburghDate = new Date(edinburghTimeStr);

    // // Shift back 1 hour for the 1:00 AM reset
    // edinburghDate.setHours(edinburghDate.getHours() - 1);

    // const year = edinburghDate.getFullYear();
    // const month = String(edinburghDate.getMonth() + 1).padStart(2, '0');
    // const day = String(edinburghDate.getDate()).padStart(2, '0');
    // const currentBusinessDate = `${year}-${month}-${day}`;

    const now = new Date();
    const edinburghTimeStr = now.toLocaleString("en-US", {
      timeZone: "Europe/London",
    });
    const shiftedDateObj = new Date(edinburghTimeStr);

    // Shift back 1 hour for the 1:00 AM reset
    shiftedDateObj.setHours(shiftedDateObj.getHours() - 1);

    const year = shiftedDateObj.getFullYear();
    const month = String(shiftedDateObj.getMonth() + 1).padStart(2, "0");
    const day = String(shiftedDateObj.getDate()).padStart(2, "0");

    // Reusing your exact variable names
    const businessDateString = `${year}-${month}-${day}`;
    const weekIdString = getShiftedWeekId(shiftedDateObj);

    // Extract month info from your 1:00 AM shiftedDateObj
    const monthName = shiftedDateObj.toLocaleString("en-US", { month: "long" });
    const currentYear = shiftedDateObj.getFullYear();
    const currentMonthKey = `${monthName} ${currentYear}`;
    const runTime = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
    });

    for (var t in terminals) {
      let currentReportTime = parseInt(
        terminals[t]._led_latest_report_time,
        10
      );
      let activeSeconds = 0;

      const queryResults = await wixData
        .query("TerminalDailyStats")
        .eq("led_id", String(terminals[t].led_id))
        .find();

      
      if (queryResults.items.length > 0) {
        let record = queryResults.items[0];
        const lastKnownTime = record.last_processed_timestamp;
        let weekReset = record.lastWeekReset || "";
        let weekPay = record.weekPay || {};
        // --- YOUR ORIGINAL CONSOLE LOGS ---
        console.log(
          "For Terminal-",
          terminals[t].led_name,
          "--Current Readable report TIme:",
          new Date(currentReportTime * 1000),
          "--Previous Report TIme:",
          new Date(record.last_processed_timestamp * 1000)
        );
        console.log(
          "Current report timee:",
          currentReportTime,
          "last proces time:",
          record.last_processed_timestamp
        );
        console.log(
          "WeekIdString:",
          weekIdString,
          "-CurrentWeek-",
          record.week_id
        );

        // --- GAP DETECTION LOGIC ---
        let dailySeconds = record.total_active_seconds || 0;
        const MAX_ALLOWED_GAP_SECONDS = 2400;
        if (currentReportTime > lastKnownTime) {
          const timeDifference = currentReportTime - lastKnownTime;

          // Reset if the business date has rolled over past 1:00 AM
          if (
            record.business_date &&
            record.business_date !== businessDateString
          ) {
            console.log(
              `Resetting daily total_active_seconds for ${terminals[t].led_name}.`
            );
            dailySeconds = 0;
          }

          // Increment the daily counter

          if (timeDifference <= MAX_ALLOWED_GAP_SECONDS) {
            activeSeconds = timeDifference;
          } else {
            console.log(
              `Connection gap of ${timeDifference}s detected for ${terminals[t].led_name}. Assuming terminal was offline.`
            );
            activeSeconds = 0;
          }
        }

        // Initialize historical fields in case they don't exist yet on older records
        let weeklyHistoryObj = record.weeklyHistory || {};
        let monthlyHistoryObj = record.monthlyHistory || {};
        let currentWeekSecs = record.currentWeekSeconds || 0;
        let currentMonthSecs = record.currentMonthSeconds || 0;

        // --- WEEKLY RESET LOGIC ---
       
        if (record.week_id !== weekIdString) {
          console.log(
            `Resetting weekly stats for ${terminals[t].led_name}. Saving week: ${record.week_id}`
          );
          let amount = 0;
          let totalHrs = currentWeekSecs / 3600;
          if (totalHrs <= 15.0) {
            amount = 5;
            console.log("Rider To Be Paid less than 15 hrs:", amount);
          } else if (totalHrs > 25.0) {
            amount = 25;
            console.log("Rider To Be Paid more than 25 hrs:", amount);
          } else {
            // Between 15 and 25 hours: Sliding scale from £6 to £15
            const minHrs = 15.0;
            const maxHrs = 25.0;
            const minPayout = 6.0;
            const maxPayout = 15.0;

            // Calculate the exact proportional amount
            let exactAmount =
              minPayout +
              ((totalHrs - minHrs) / (maxHrs - minHrs)) *
                (maxPayout - minPayout);

            // Round to the nearest whole pound (e.g., 8.52 becomes 9, 8.49 becomes 8)
            amount = Math.round(exactAmount);
            if(amount>15.0){
              amount=15.0
            }
            console.log("Rider To Be Paid between 15 to 25 hrs:", amount);
          }
          let obj = {
            currentWeekId: record.week_id,
            weekSeconds: currentWeekSecs,
            amount: amount,
          };
          weekPay = obj;
          weeklyHistoryObj[record.week_id] = currentWeekSecs;
          record.weeklyHistory = weeklyHistoryObj;
          currentWeekSecs = 0;
          weekReset = String(new Date().toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
          }));

          
        }

        // --- MONTHLY RESET LOGIC ---
        if (record.monthKey !== currentMonthKey) {
          console.log(
            `Resetting monthly stats for ${terminals[t].led_name}. Saving month: ${record.monthKey}`
          );
          monthlyHistoryObj[record.monthKey] = {
            month: record.monthKey,
            totalSeconds: currentMonthSecs,
          };

          record.monthlyHistory = monthlyHistoryObj;
          currentMonthSecs = 0;
        }
        if (record.business_date !== businessDateString) {
          dailySeconds = 0;
        }
        // --- INCREMENT ONGOING TOTALS ---
        dailySeconds += activeSeconds;
        currentWeekSecs += activeSeconds;
        currentMonthSecs += activeSeconds;

        // --- BUILD RECORD TO UPDATE ---
        console.log("WeekPay:",weekPay,"WeekReset:",weekReset)
        let updatedRecord = {
          _id: record._id,
          ridername: record.ridername || "",
          terminalName: terminals[t].led_name,
          led_id: String(terminals[t].led_id),
          business_date: businessDateString,
          week_id: weekIdString,
          monthKey: currentMonthKey,
          weekPay:weekPay,
          currentWeekSeconds: currentWeekSecs,
          currentMonthSeconds: currentMonthSecs,
          weeklyHistory: weeklyHistoryObj,
          monthlyHistory: monthlyHistoryObj,
          total_active_seconds: dailySeconds,
          last_processed_timestamp: currentReportTime,
          severRunAt: runTime,
          lastWeekReset: String(weekReset),
        };

        await wixData.bulkUpdate("TerminalDailyStats", [updatedRecord]);
      } else {
        // --- CREATE NEW RECORD IF NONE EXISTS ---
        console.log(
          `Creating initial record for Terminal- ${terminals[t].led_name}`
        );

        let newRecord = {
          ridername: "",
          terminalName: terminals[t].led_name,
          led_id: String(terminals[t].led_id),
          business_date: businessDateString,
          week_id: weekIdString,
          monthKey: currentMonthKey,
          currentWeekSeconds: 0,
          weekPay:{},
          currentMonthSeconds: 0,
          weeklyHistory: {},
          monthlyHistory: {},
          total_active_seconds: 0,
          last_processed_timestamp: currentReportTime,
          severRunAt: runTime,
          lastWeekReset: "",
        };

        await wixData.insert("TerminalDailyStats", newRecord);
      }
    }
    console.log("Successfully processed all screens.");
  } catch (error) {
    console.error("Error logging terminal statuses:", error);
  }
}
