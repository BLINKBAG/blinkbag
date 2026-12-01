import wixData from "wix-data";
import { authentication, currentMember } from "wix-members-frontend";
// import { downloadAnything } from 'backend/downloadFile.web'
import { deleteRiderForm, riderFormData } from "backend/riderBackend.web";
// import { cool } from "backend/getcollectionList.web"
import wixLocationFrontend from "wix-location-frontend";
import wixWindowFrontend from "wix-window-frontend";

import wixAnimationsFrontend from "wix-animations-frontend";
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
  let data = {};
  let memdata = {};
  let member = {};

  async function oho(fin) {
    member = await currentMember.getMember();
    console.log(member);
    if (authentication.loggedIn() == true) {
      data = await wixData
        .query("blinkAccounting")
        .eq("accYear", fin)
        .find();
      datas = data.items;

      console.log("Datasss:",datas)
      if (datas.length != 0) {
        for (var i in datas) {
          console.log(datas[i].creditInfo);
          let info = datas[i].creditInfo;

          let name = member.contactDetails.firstName;

          console.log("Compares:",name,"----",datas[i].memname)
          if (name == datas[i].memname||datas[i].memname.includes(name)) {
            memdata = datas[i];
          }
          for (var o in datas[i].creditInfo) {
            let obj = {
              name: datas[i].adminName,
              date: info[o].dateNtime,
              type: info[o].type,
              amount: info[o].amount,
              reason: info[o].reason,
              year: finYear,
            };
            console.log("OBJ:", obj);
            ara.unshift(obj);
          }

          console.log(ara);
          yearNmonthly(ara);
          // Loop through the data to calculate totals

          //  $w("#aho").pagination = { type: "pagination", rowsPerPage: 3 };
          $w("#aho").rows = ara;
        }
      } else {
        datas = [];
      }
    }
  }
  let finYear = getScottishFinancialYear();
  oho(finYear)
 
  let ara = [];
  let datas = [];
  let totalDeposit = 0;
  let totalPaid = 0;

  $w("#finyear").value = finYear;
  console.log("Fin Year:", finYear);

  let fyStartYear = "";
  function yearNmonthly(araa, type = "current") {
    if (type == "changeYear") {
      let dep = 0;
      let paid = 0;
      araa.forEach((transaction) => {
        // We ensure 'amount' exists to avoid errors on the empty objects
        if ($w("#finyear").value == transaction.year) {
          if (transaction.type === "credit" && transaction.amount) {
            dep += Number(transaction.amount);
          } else if (transaction.type === "debit" && transaction.amount) {
            paid += Number(transaction.amount);
          }
        }
      });
      console.log(dep, "----", paid);
      // Function to format numbers to Pound (£) currency
      const formatToPounds = (number) => {
        return new Intl.NumberFormat("en-GB", {
          style: "currency",
          currency: "GBP",
        }).format(number);
      };

      // Assign the formatted strings to your text elements
      // Note: Make sure the IDs in your Wix Editor exactly match "deposit" and "paid"
      $w("#deposits").text = formatToPounds(dep);
      $w("#paid").text = formatToPounds(paid);
      $w("#box45").hide();
    } else {
      let totalDeposit = 0;
      let totalPaid = 0;
      araa.forEach((transaction) => {
        // We ensure 'amount' exists to avoid errors on the empty objects
        if (transaction.type === "credit" && transaction.amount) {
          totalDeposit += Number(transaction.amount);
        } else if (transaction.type === "debit" && transaction.amount) {
          totalPaid += Number(transaction.amount);
        }
      });
      console.log(totalDeposit, "----", totalPaid);
      // Function to format numbers to Pound (£) currency
      const formatToPounds = (number) => {
        return new Intl.NumberFormat("en-GB", {
          style: "currency",
          currency: "GBP",
        }).format(number);
      };

      // Assign the formatted strings to your text elements
      // Note: Make sure the IDs in your Wix Editor exactly match "deposit" and "paid"
      $w("#deposits").text = formatToPounds(totalDeposit);
      $w("#paid").text = formatToPounds(totalPaid);

      monthlyStats(araa);
      $w("#box45").show();
    }
  }
  function monthlyStats(arr) {
    const transactions = arr; // Assuming arr is your data source

    let totalDeposit = 0;
    let totalPaid = 0;

    // 1. Get the current date details
    const currentDate = new Date();
    const currentMonth = String(currentDate.getMonth() + 1).padStart(2, "0");

    // Get BOTH formats of the current year for comparison
    const currentYearFull = String(currentDate.getFullYear()); // e.g., "2026"
    const currentYearShort = currentYearFull.slice(-2); // e.g., "26"

    // 2. Loop through and filter
    transactions.forEach((transaction) => {
      if (transaction.date) {
        const dateParts = transaction.date.split("-");

        // The month is always in the middle (index 1) for both DD-MM-YY and YYYY-MM-DD
        const transactionMonth = dateParts[1];

        // Determine the year:
        // If the first part is 4 characters long, it's YYYY. Otherwise, the year is at the end (YY).
        const transactionYear =
          dateParts[0].length === 4 ? dateParts[0] : dateParts[2];

        // 3. Check if month matches AND year matches either the full or short current year
        if (
          transactionMonth === currentMonth &&
          (transactionYear === currentYearFull ||
            transactionYear === currentYearShort)
        ) {
          if (transaction.type === "credit" && transaction.amount) {
            totalDeposit += Number(transaction.amount);
          } else if (transaction.type === "debit" && transaction.amount) {
            totalPaid += Number(transaction.amount);
          }
        }
      }
    });
    // 4. Format numbers to Pound (£) currency
    const formatToPounds = (number) => {
      return new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency: "GBP",
      }).format(number);
    };
    console.log(totalDeposit)
    // 5. Assign the formatted strings to the Wix text elements
    $w("#monthDeposit").text = formatToPounds(totalDeposit);
    $w("#monthPaid").text = formatToPounds(totalPaid);
  }
  function getScottishFinancialYear(inputDate = new Date()) {
    const year = inputDate.getFullYear();
    const month = inputDate.getMonth(); // 0-indexed: 0 = Jan, 3 = Apr
    const day = inputDate.getDate();

    let fyStartYear;

    // Check if the current date is before April 6th
    if (month < 3 || (month === 3 && day < 6)) {
      fyStartYear = year - 1;
    } else {
      fyStartYear = year;
    }

    const fyEndYear = fyStartYear + 1;

    // Extract the last two digits of the years
    const shortStart = String(fyStartYear).slice(-2);
    const shortEnd = String(fyEndYear).slice(-2);

    return `FY${shortStart}-${shortEnd}`;
  }
  $w("#updateHisab").onClick((event) => {
    let tranType = $w("#tranType").value;
    let am = $w("#amount").value;
    let reason = $w("#reason").value;

    console.log("MemeData:", memdata);
    if (finYear == memdata.accYear) {
      console.log(tranType, reason, $w("#reason").value);
      console.log(memdata);

      memdata.creditInfo.unshift({
        type: tranType,
        reason: reason.toString(),
        amount: am,
        dateNtime: new Date()
          .toLocaleDateString("en-CA")
          .replace("/", "-")
          .replace("/", "-"),
      });

      wixData.bulkUpdate("blinkAccounting", [memdata]).then((obj) => {
        console.log("Ari:", ara);
        ara.unshift({
          name: memdata.adminName,
          date: new Date()
            .toLocaleDateString("en-CA")
            .replace("/", "-")
            .replace("/", "-"),
          amount: am,
          type: tranType,
          reason: reason,
          year: finYear,
        });
        yearNmonthly(ara);
        $w("#aho").rows = ara;
        console.log(obj);
      });
    } else {
      console.log(tranType, reason, $w("#reason").value);
      console.log(memdata);
      memdata.accYear = finYear;
      memdata.creditInfo.unshift({
        type: tranType,
        reason: reason.toString(),
        amount: am,
        dateNtime: new Date().toLocaleDateString("en-GB"),
        year: memdata.accYear,
      });
      wixData.bulkInsert("blinkAccounting", [memdata]).then((insert) => {
        console.log("New Year Started:", insert);
      });
    }
  });
  $w("#memname").onChange(async (event) => {
    let mem = $w("#memname").value;
    let og = [];
    let memdata = await wixData
      .query("blinkAccounting")
      .eq("memname", mem)
      .find();
    let info = memdata.items[0].creditInfo;

    for (var o in info) {
      let name = mem;
      if (name == memdata.items[0].memname) {
        // memdata = info[i]
      }
      let obj = {
        name: memdata.items[0].adminName,
        date: info[o].dateNtime,
        type: info[o].type,
        amount: info[o].amount,
        reason: info[o].reason,
        year: memdata.items[0].accYear,
      };
      console.log("OBJ:", obj);
      og.unshift(obj);
      $w("#aho").rows = og;
    }
  });

  $w("#finyear").onChange(async (ev) => {
    let finyear = $w("#finyear").value;
    let newf = [];

    data = await wixData.query("blinkAccounting").eq("accYear", finyear).find();
    let datas = data.items;
    console.log("Datas Real:", datas);
    for (var i in datas) {
      let fin = datas[i].accYear;
      //console.log("Datas:",datas[i])
      console.log(fin, "--------", finyear);
      if (finyear == fin) {
        let finwise = datas[i].creditInfo;
        console.log("Name:", datas[i].adminName);
        if (finwise.length != 0) {
          for (var j in finwise) {
            let obj = {
              name: datas[i].adminName,
              date: finwise[j].dateNtime,
              type: finwise[j].type,
              amount: finwise[j].amount,
              reason: finwise[j].reason,
              year: $w("#finyear").value,
            };
            console.log("Datas-", datas);

            newf.unshift(obj);
          }
        } else {
          console.log("No Transaction this year so far");
        }
      }

      console.log("Finyear Wise:", newf);
    }
    yearNmonthly(newf, "changeYear");
    $w("#aho").rows = newf;
  });
  $w("#resetdata").onClick((ev) => {
    $w("#aho").rows = ara;
    $w("#finyear").value = finYear;
    $w("#fromDate").value = null;
    $w("#memname").value = "";
    $w("#box45").show();
  });
  $w("#fromDate").onChange(async (event) => {
    data = await wixData.query("blinkAccounting").find();
    let datas = data.items;
    let newAra = [];

    console.log("Datas:", datas);
    if (datas.length != 0) {
      for (var i in datas) {
        console.log("From Date:", datas[i].creditInfo);
        let info = datas[i].creditInfo;

        // let name = member.profile.nickname;
        // if (name == datas[i].memname) {
        //   memdata = datas[i];
        // }
        for (var o in datas[i].creditInfo) {
          let obj = {
            name: datas[i].adminName,
            date: info[o].dateNtime,
            type: info[o].type,
            amount: info[o].amount,
            reason: info[o].reason,
            year: datas[i].accYear,
          };
          console.log("OBJ:", obj);
          newAra.unshift(obj);
        }
      }
    }
    let date = $w("#fromDate").value;

    newAra = newAra.filter((item) => {
      if (item.date == undefined || item.date == null) {
        return false;
      } else {
        return true;
      }
    });
    console.log(newAra);
    const result = runFilter(newAra);

    console.log("REsulT Date:", result);
    //  yearNmonthly(result)
    $w("#aho").rows = result;
  });
  function parseDateString(dateString) {
    if (typeof dateString !== "string") {
      return null; // Ignore non-string date values
    }

    // Standardize delimiter to '-'
    const normalizedString = dateString.replace(/\//g, "-");
    const parts = normalizedString.split("-");

    if (parts.length !== 3) {
      return null; // Invalid format
    }

    let [day, month, year] = parts;

    // If the year is 2 digits (e.g., '25'), prepend '20' to make it '2025'.
    if (year.length === 2) {
      year = "20" + year;
    }

    // Create date in a format that the Date constructor understands reliably (YYYY-MM-DD).
    // The constructor correctly handles month index (0-11).
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));

    // Check for invalid date (e.g., "32-13-2025")
    if (isNaN(date.getTime())) {
      return null;
    }

    return date;
  }

  /**
   * Filters an array of transaction objects to find records between a start date and the current date.
   * @param {Array<Object>} data The array of transaction objects.
   * @param {string} userStartDateString The start date in 'YYYY-MM-DD' format from the date picker.
   * @returns {Array<Object>} A new array containing the filtered objects.
   */
  /**
   * Parses a date string in either YYYY-MM-DD, DD-MM-YYYY, or DD-MM-YY format.
   * @param {string} dateStr The date string to parse.
   * @returns {Date} A parsed JavaScript Date object.
   */
  function parseFlexibleDate(dateStr) {
    if (!dateStr || typeof dateStr !== "string") return new Date(NaN);

    const parts = dateStr.split("-");

    // Fallback to standard parsing if it doesn't contain exactly 3 parts
    if (parts.length !== 3) return new Date(dateStr);

    let year, month, day;

    // Check if format is YYYY-MM-DD (Year is first)
    if (parts[0].length === 4) {
      year = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10) - 1; // Months are 0-indexed in JS
      day = parseInt(parts[2], 10);
    }
    // Otherwise, assume format is DD-MM-YY or DD-MM-YYYY
    else {
      day = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10) - 1;

      const yearPart = parts[2];
      // If year is 2 digits (e.g., '24'), prepend '20' to make it '2024'
      year =
        yearPart.length === 2
          ? 2000 + parseInt(yearPart, 10)
          : parseInt(yearPart, 10);
    }

    return new Date(year, month, day);
  }

  function filterRecordsByDate(data, userStartDateString) {
    // 1. Get the current date and set it to the end of the day for an inclusive comparison.
    const currentDate = new Date();
    currentDate.setHours(23, 59, 59, 999);

    // 2. Parse the user's selected start date using the flexible parser.
    const startDate = parseFlexibleDate(userStartDateString);
    startDate.setHours(0, 0, 0, 0); // Set to the beginning of the day.

    if (isNaN(startDate.getTime())) {
      console.error("Invalid start date provided:", userStartDateString);
      return []; // Return empty if the start date is bad
    }

    // 3. Use the .filter() method to create the new array.
    const filteredArray = data.filter((item) => {
      // Parse the date from the current transaction object.
      // NOTE: If your data items also use mixed formats, you can replace your
      // existing `parseDateString` with `parseFlexibleDate(item.date)` here!
      if (!item.date) {
        return false;
      }

      const transactionDate = parseDateString(item.date);
      console.log("Ole:", transactionDate);
      // If the date is invalid or couldn't be parsed, exclude it from the results.
      if (!transactionDate || isNaN(transactionDate.getTime())) {
        return false;
      }
      console.log("Starte Date:", startDate, "Current:", currentDate);
      // 4. Return true only if the transaction date is within the desired range.
      return transactionDate >= startDate && transactionDate <= currentDate;
    });

    return filteredArray;
  }

  /**
   * This function is called when the user clicks the "Filter" button.
   * It gets the user's input, runs the filter, and displays the results.
   */
  function runFilter(ara) {
    const startDateValue = $w("#fromDate").value;

    let dt = startDateValue
      .toLocaleDateString("en-CA")
      .replace("/", "-")
      .replace("/", "-");
    console.log(dt);
    if (!startDateValue) {
      console.log("Please select a start date.");
      return;
    }

    // Call the main filtering function
    const filteredResults = filterRecordsByDate(ara, dt);
    console.log(filteredResults);
    return filteredResults;
    // Display the results on the page
    //displayResults(filteredResults);
  }
  //     const resultsContainer = document.getElementById('results');
  //     const contentDiv = document.getElementById('results-content');
  //     const noResultsP = document.getElementById('no-results');

  //     // Clear previous results
  //     contentDiv.innerHTML = '';

  //     if (results.length > 0) {
  //         noResultsP.classList.add('hidden');
  //         results.forEach(item => {
  //             const itemDiv = document.createElement('div');
  //             itemDiv.className = 'result-item grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm';
  //             itemDiv.innerHTML = `
  //                 <div>
  //                     <p class="font-semibold text-gray-800">${item.name}</p>
  //                     <p class="text-gray-500">${item.date}</p>
  //                 </div>
  //                 <div>
  //                     <p class="text-gray-500">Type</p>
  //                     <p class="font-medium text-gray-900">${item.type}</p>
  //                 </div>
  //                 <div>
  //                     <p class="text-gray-500">Amount</p>
  //                     <p class="font-medium text-gray-900">${item.amount}</p>
  //                 </div>
  //                 <div>
  //                     <p class="text-gray-500">Reason</p>
  //                     <p class="font-medium text-gray-900 break-words">${Array.isArray(item.reason) ? item.reason.join(', ') : item.reason}</p>
  //                 </div>
  //             `;
  //             contentDiv.appendChild(itemDiv);
  //         });
  //     } else {
  //         noResultsP.classList.remove('hidden');
  //     }

  //     resultsContainer.classList.remove('hidden');
  // }
});
