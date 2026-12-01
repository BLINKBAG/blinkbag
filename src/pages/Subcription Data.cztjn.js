// API Reference: https://www.wix.com/velo/reference/api-overview/introduction
// “Hello, World!” Example: https://learn-code.wix.com/en/article/hello-world

import wixData from "wix-data";
import { triggeredEmails } from 'wix-crm';
import { codlokon_run } from "backend/codlokon_fetcher.web";
import wixLocationFrontend from "wix-location-frontend";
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
    $w("#subAnaliticsGraph").hide()
    let arr = [];
    let ads = [];
    let adsObj = {};
     $w("#recieptBox").hide()
    // Query the 'AdsManager' collection for the first 10 items
    wixData
        .query("adsmanager")
        .fields("subsPurchased", "phone", "subscriptionType", "subscribed", "memId", "bussinessName", "email","clientName")
        .limit(10)
        .find()
        .then(async (item) => {
            console.log("Ads:", item);
            ads = item.items;
            adsObj = item;

            for (var i in ads) {
                let obj = {};
                let startDate = "";
                let endDate = "";

                if (ads[i].subscriptionType.length != 0) {
                    console.log("Matter:",new Date(ads[i].subscriptionType[0].subRenewedOn).toLocaleDateString())
                    if (ads[i].subscribed == undefined) {
                        obj = {
                            _id: i + ads[i].memId,
                            businessName: ads[i].bussinessName,
                            email: ads[i].email,
                            phone: ads[i].phone,
                            startDate: "-",
                            endDate: "-",
                            subscribed: false,
                            iscancelled: "yes",
                            planName: "No-plan Active",
                            memId:ads[i].memId,
                            price:ads[i].subscriptionType[0].subPrice,
                            memName:ads[i].clientName
                        };
                    } else {
                        obj = {
                            _id: i + ads[i].memId,
                            businessName: ads[i].bussinessName,
                            email: ads[i].email,
                            phone: ads[i].phone,
                            startDate: new Date(ads[i].subscriptionType[0].subRenewedOn).toLocaleDateString().replace("/", "-").replace("/", "-"),
                            endDate: new Date(ads[i].subscriptionType[0].subEndDate).toLocaleDateString().replace("/", "-").replace("/", "-"),
                            subscribed: ads[i].subscribed,
                            iscancelled: ads[i].subscriptionType[0].isCancelRequested,
                            planName: ads[i].subscriptionType[0].subType,
                            memId:ads[i].memId,
                            price:ads[i].subscriptionType[0].subPrice,
                            memName:ads[i].clientName
                        };
                    }
         
                    arr.unshift(obj);
                }
            }
            console.log(arr);
            $w("#subdata").data = arr;
        });
   

    $w("#closeReciept").onClick(()=>{
        $w("#recieptBox").hide("puff")
    })
    $w("#subdata").onItemReady(async($item, itemData) => {
        // Bind data to text elements using their IDs
        $item("#businessName").text = itemData.businessName;
        $item("#email").text = itemData.email;
        $item("#phone").text = itemData.phone;
        $item("#startDate").text = itemData.startDate;
        $item("#endDate").text = itemData.endDate;
        $item("#planName").text = itemData.planName;
        
        // Apply conditional styling based on the 'subscribed' property
        if (itemData.subscribed === false) {
            $item("#subscribed").html =
                "<p style='color:red;font-weight:bold;'>" + "No" + "</p>";

            $item("#businessName").html =
                "<p style='color:red;font-weight:bold;'>" +
                itemData.businessName +
                "</p>";
        } else {
            $item("#subscribed").html =
                "<p style='color:green;font-weight:bold;'>" + "Yes" + "</p>";

            $item("#businessName").html =
                "<p style='color:green;font-weight:bold;'>" +
                itemData.businessName +
                "</p>";
        }
        if (itemData.iscancelled === "yes") {
            $item("#iscancelled").html =
                "<p style='color:green;font-weight:bold;'>Yes</p>";
        } else {
            $item("#iscancelled").html =
                "<p style='color:red;font-weight:bold;'>No</p>";
        }
        
        $item("#sendReciept").onClick(async()=>{

            console.log("Memnane:",itemData.memName)
            let data=await wixData.query("BusinessAccounts").eq("bizname",itemData.memName).fields("address","pincode").find()

            console.log("Data Biz:",data.items[0])
            let address=data.items[0].address+","+data.items[0].pincode+" ,Edinburgh,UK"
            triggeredEmails.emailMember('VSAyaRE',itemData.memId, {
                variables: {
                      issuedate: itemData.startDate,
                      name:  itemData.businessName,
                      address:address,
                      email:itemData.email,
                      phone: itemData.phone,
                      planname: itemData.planName,
                      price: "₤ "+itemData.price,
                      total: "₤ "+itemData.price,
                      subTotal: "₤ "+itemData.price,
                      vat: "₤ 0.0",
                      totalPaid: "₤ "+itemData.price,
                      SITE_URL:"www.blinkbag.com"
                }
              }).then(()=>{
                console.log("Reciept Sent")
                $w("#recieptBox").show("puff")
              });
        })
    });
    $w("#filter2").onChange(async () => {
        try {
            const selectedValue = JSON.parse($w("#filter2").value); // Parse the selected value
            let filteredAds;
            arr = await beforeEverything()
            // Filter the ads array based on the selected value
            if (selectedValue === true) {
                filteredAds = arr.filter((ad) => ad.subscribed === true);
            } else if (selectedValue === false) {
                filteredAds = arr.filter((ad) => ad.subscribed === false);
            } else if ($w("#filter2").value === "all") {
                filteredAds = arr; // No filter if no valid option is selected
            }
            $w("#text45")
                .scrollTo()
                .then(() => {
                    console.log("Scrolled to the top of the page");
                })
                .catch((error) => {
                    console.error("Error while scrolling:", error);
                });
            // Populate the repeater with the filtered data
            $w("#subdata").data = filteredAds;
        } catch (err) {
            $w("#subdata").data = arr;
        }
    });

    $w("#autoRenew").onChange(async () => {
        try {
            const selectedValue = JSON.parse($w("#autoRenew").value); // Parse the selected value
            let filteredAds;

            // Filter the ads array based on the selected value
            arr = await beforeEverything()
            if (selectedValue === true) {
                filteredAds = arr.filter((ad) => ad.iscancelled == "yes");
                console.log("is cancelled:", filteredAds);
            } else if (selectedValue === false) {
                filteredAds = arr.filter((ad) => ad.iscancelled == "no");
                console.log("is Non-cancelled:", filteredAds);
            } else if ($w("#filter2").value === "all") {
                filteredAds = arr; // No filter if no valid option is selected
            }
            $w("#text45")
                .scrollTo()
                .then(() => {
                    console.log("Scrolled to the top of the page");
                })
                .catch((error) => {
                    console.error("Error while scrolling:", error);
                });
            // Populate the repeater with the filtered data
            $w("#subdata").data = filteredAds;
        } catch (err) {
            console.log(err);
            $w("#subdata").data = arr;
        }
    });
    $w("#filter1").onKeyPress(async (event) => {
        if (event.key === "Enter") {
            // Check if the pressed key is "Enter"
            const filterValue = event.target.value; // Get the value entered in the filter input
            arr = await beforeEverything()

            if (!filterValue) {
                // If the input is empty, clear the repeater
                $w("#subdata").data = arr;
                return;
            }

            // Filter the array based on the input value
            const filteredData = arr.filter((item) => {
                return (
                    item.phone?.includes(filterValue) ||
                    item.businessName?.includes(filterValue) ||
                    item.email?.includes(filterValue)
                );
            });
            $w("#text45")
                .scrollTo()
                .then(() => {
                    console.log("Scrolled to the top of the page");
                })
                .catch((error) => {
                    console.error("Error while scrolling:", error);
                });
            // Update the repeater with the filtered data
            $w("#subdata").data = filteredData;
        }
    });
    $w("#section3").onViewportLeave(() => {
        // Instantly hide the header section when it leaves the viewport
        $w("#section3").hide("none");
    });

    $w("#section3").onViewportEnter(() => {
        // Instantly show the header section when it enters the viewport
        $w("#section3").show();
    });
    $w("#fromdate").onChange(async (event) => {
        const selectedDate = event.target.value;

        // Ensure the selected date is a valid Date object
        const selectedDateObj = new Date(selectedDate);
        let arr = await beforeEverything()

        // console.log("Ara:",arr)
        // Filter the array to include items with startDate after the selected date and subscribed status
        const filteredData = arr.filter((item) => {
            const itemStartDate = new Date(item.startDate.split('-').reverse().join('-')); // Convert item.startDate to a Date object
            return itemStartDate > selectedDateObj && item.subscribed;
        });
        console.log("Filter:", filteredData)

        // Set the filtered data to the repeater
        $w("#subdata").data = filteredData;

        // Optionally, define how each item in the repeater should be displayed
    });
    $w("#ontop").onClick((ev) => {
        $w("#text45").scrollTo();
    });

    $w("#next").onClick(async (event) => {
        try {
            adsObj = await adsObj.next();
            let ada = adsObj.items;
            console.log("DAta Items:", ada);
            for (var i in ada) {
                let obj = {};
                let startDate = "";
                let endDate = "";

                if (ada[i].subscriptionType.length != 0) {
                    if (ada[i].subscribed == undefined) {
                        obj = {
                            _id: i + ada[i].memId,
                            businessName: ada[i].bussinessName,
                            email: ada[i].email,
                            phone: ada[i].phone,
                            startDate: "-",
                            endDate: "-",
                            subscribed: ada[i].subscribed,
                            iscancelled: "yes",
                            planName: "No-plan Active",
                        };
                    } else {
                        obj = {
                            _id: i + ada[i].memId,
                            businessName: ada[i].bussinessName,
                            email: ada[i].email,
                            phone: ada[i].phone,
                            startDate: ada[i].subscriptionType[0].subRenewedOn.split("T")[0].replace("/", "-").replace("/", "-"),
                            endDate: ada[i].subscriptionType[0].subEndDate.split("T")[0].replace("/", "-").replace("/", "-"),
                            subscribed: ada[i].subscribed,
                            iscancelled: ada[i].subscriptionType[0].isCancelRequested,
                            planName: ada[i].subscriptionType[0].subType,
                        };
                    }
                    arr.push(obj);
                }
                console.log(arr);
                $w("#subdata").data = arr;

                const repeaterItem = $w("#subdata").forEachItem(
                    ($item, itemData, index) => {
                        if (index === arr.length - 1) {
                            $item("#section17")
                                .scrollTo()
                                .then(() => {
                                    console.log("Scrolled to the last item");
                                });
                        }
                    }
                );
            }
            //  let next=await ads.next()
        } catch (err) {
            console.log("No More data");
        }
    });
    async function beforeEverything() {
        arr = []
        if (adsObj.hasNext() == true) {
            while (adsObj.hasNext()) {
                // Add the current page's items to the array

                adsObj = await adsObj.next(); // Fetch the next page of results
                ads = ads.concat(adsObj.items);
            }
            let ada = ads;
            console.log(ada);
            // Add the last page's items to the array

            for (var i in ads) {
                let obj = {};
                let startDate = "";
                let endDate = "";
                console.log("I it:", ads[i].subscribed);

                for (var j in ads[i].subscriptionType) {
                    if (ads[i].subscribed == undefined) {
                        obj = {
                            _id: i + ada[i].memId + Math.floor(Math.random() * 100000) + 1,
                            businessName: ada[i].bussinessName,
                            email: ada[i].email,
                            phone: ada[i].phone,
                            startDate: "-",
                            endDate: "-",
                            subscribed: false,
                            iscancelled: "yes",
                            planName: "No-plan Active",
                        };
                        arr.push(obj);
                    } else {
                        if (ada[i].subscriptionType.length != 0) {
                            obj = {
                                _id: i + ada[i].memId + Math.floor(Math.random() * 100000) + 1,
                                businessName: ada[i].bussinessName,
                                email: ada[i].email,
                                phone: ada[i].phone,
                                startDate: ada[i].subscriptionType[j].subRenewedOn.split("T")[0].replace("/", "-").replace("/", "-"),
                                endDate: ada[i].subscriptionType[j].subEndDate.split("T")[0].replace("/", "-").replace("/", "-"),
                                subscribed: ada[i].subscribed,
                                iscancelled: ada[i].subscriptionType[j].isCancelRequested,
                                planName: ada[i].subscriptionType[j].subType,
                            };
                        } else {
                            obj = obj = {
                                _id: i + ada[i].memId + Math.floor(Math.random() * 100000) + 1,
                                businessName: ada[i].bussinessName,
                                email: ada[i].email,
                                phone: ada[i].phone,
                                startDate: "-",
                                endDate: "-",
                                subscribed: ada[i].subscribed,
                                iscancelled: "yes",
                                planName: "No-plan Active",
                            };
                        }
                        arr.push(obj);
                    }
                }
                if (ads[i].subscriptionType.length == 0) {
                    obj = {
                        _id: i + ada[i].memId + Math.floor(Math.random() * 100000) + 1,
                        businessName: ada[i].bussinessName,
                        email: ada[i].email,
                        phone: ada[i].phone,
                        startDate: "-",
                        endDate: "-",
                        subscribed: false,
                        iscancelled: "yes",
                        planName: "No-plan Active",
                    };
                    arr.push(obj);
                }

                console.log(arr);
                // $w("#subdata").data = arr.slice();

                const repeaterItem = $w("#subdata").forEachItem(
                    ($item, itemData, index) => {
                        if (index === arr.length - 1) {
                            $item("#section17")
                                .scrollTo()
                                .then(() => {
                                    console.log("Scrolled to the last item");
                                });
                        }
                    }
                );
            }

            console.log("All data fetched:", arr);
            return arr
        } else {
            arr = []
            console.log("No More Data", arr);
            let ada = ads;
            for (var i in ada) {
                let obj = {};
                let startDate = "";
                let endDate = "";
                for (var j in ads[i].subscriptionType) {
                    if (ada[i].subscriptionType.length != 0) {
                        if (ada[i].subscribed == undefined) {
                            obj = {
                                _id: i + ada[i].memId + Math.floor(Math.random() * 100000) + 1,
                                businessName: ada[i].bussinessName,
                                email: ada[i].email,
                                phone: ada[i].phone,
                                startDate: "-",
                                endDate: "-",
                                subscribed: ada[i].subscribed,
                                iscancelled: "yes",
                                planName: "No-plan Active",
                            };
                        } else {
                            obj = {
                                _id: i + ada[i].memId + Math.floor(Math.random() * 100000) + 1,
                                businessName: ada[i].bussinessName,
                                email: ada[i].email,
                                phone: ada[i].phone,
                                startDate: ada[i].subscriptionType[j].subRenewedOn.split("T")[0].replace("/", "-").replace("/", "-"),
                                endDate: ada[i].subscriptionType[j].subEndDate.split("T")[0].replace("/", "-").replace("/", "-"),
                                subscribed: ada[i].subscribed,
                                iscancelled: ada[i].subscriptionType[j].isCancelRequested,
                                planName: ada[i].subscriptionType[j].subType,
                            };
                        }
                        arr.push(obj);
                    } else {
                        obj = {
                            _id: i + ada[i].memId + Math.floor(Math.random() * 100000) + 1,
                            businessName: ada[i].bussinessName,
                            email: ada[i].email,
                            phone: ada[i].phone,
                            startDate: "-",
                            endDate: "-",
                            subscribed: ada[i].subscribed,
                            iscancelled: "yes",
                            planName: "No-plan Active",
                        };
                        arr.push(obj);
                    }
                }
                if (ads[i].subscriptionType.length == 0) {
                    obj = {
                        _id: i + ada[i].memId + Math.floor(Math.random() * 100000) + 1,
                        businessName: ada[i].bussinessName,
                        email: ada[i].email,
                        phone: ada[i].phone,
                        startDate: "-",
                        endDate: "-",
                        subscribed: false,
                        iscancelled: "yes",
                        planName: "No-plan Active",
                    };
                    arr.push(obj);
                }

                console.log(arr);

                //  $w("#subdata").data = arr;

                //$w("#subdata").hide()

            }
            return arr
        }
    }
    $w("#subGraph").onClick(async (event) => {
        // Array to store all items
        // Fetch the first set of results

        // Loop to fetch all pages of data
        let totalRevenue = [];
        arr = []
        if (adsObj.hasNext() == true) {
            while (adsObj.hasNext()) {
                // Add the current page's items to the array

                adsObj = await adsObj.next(); // Fetch the next page of results
                ads = ads.concat(adsObj.items);
            }
            let ada = ads;
            console.log("Admanager on subs:",ada);
            // Add the last page's items to the array

            for (var i in ads) {
                let obj = {};
                let startDate = "";
                let endDate = "";
                console.log("I it:", ads[i].subscribed);

                for (var j in ads[i].subscriptionType) {
                    if (ads[i].subscribed == undefined) {
                        obj = {
                            _id: i + ada[i].memId+ Math.floor(Math.random() * 100000) + 1,
                            businessName: ada[i].bussinessName,
                            email: ada[i].email,
                            phone: ada[i].phone,
                            startDate: "-",
                            endDate: "-",
                            subscribed: false,
                            iscancelled: "yes",
                            planName: "No-plan Active",
                        };
                        arr.push(obj);
                    } else {
                        if (ada[i].subscriptionType.length != 0) {
                            obj = {
                                _id: i + ada[i].memId+ Math.floor(Math.random() * 100000) + 1,
                                businessName: ada[i].bussinessName,
                                email: ada[i].email,
                                phone: ada[i].phone,
                                startDate: new Date(ads[i].subscriptionType[0].subRenewedOn).toLocaleDateString().replace("/", "-").replace("/", "-"),
                                endDate: new Date(ads[i].subscriptionType[0].subEndDate).toLocaleDateString().replace("/", "-").replace("/", "-"),
                                subscribed: ada[i].subscribed,
                                iscancelled: ada[i].subscriptionType[j].isCancelRequested,
                                planName: ada[i].subscriptionType[j].subType,
                            };
                        } else {
                            obj = obj = {
                                _id: i + ada[i].memId+ Math.floor(Math.random() * 100000) + 1,
                                businessName: ada[i].bussinessName,
                                email: ada[i].email,
                                phone: ada[i].phone,
                                startDate: "-",
                                endDate: "-",
                                subscribed: ada[i].subscribed,
                                iscancelled: "yes",
                                planName: "No-plan Active",
                            };
                        }
                        arr.push(obj);
                    }
                }
                if (ads[i].subscriptionType.length == 0) {
                    obj = {
                        _id: i + ada[i].memId+ Math.floor(Math.random() * 100000) + 1,
                        businessName: ada[i].bussinessName,
                        email: ada[i].email,
                        phone: ada[i].phone,
                        startDate: "-",
                        endDate: "-",
                        subscribed: false,
                        iscancelled: "yes",
                        planName: "No-plan Active",
                    };
                    arr.push(obj);
                }
                totalRevenue.push(ada[i].subsPurchased);
                console.log(arr);
                $w("#subdata").data = arr;
                console.log("Revenue:", totalRevenue);
                
            }

            console.log("All data fetched:", arr);
        } else {
            arr = []
            console.log("No More Data", arr);
            let ada = ads;
            for (var i in ada) {
                let obj = {};
                let startDate = "";
                let endDate = "";
                for (var j in ads[i].subscriptionType) {
                    if (ada[i].subscriptionType.length != 0) {
                        if (ada[i].subscribed == undefined) {
                            obj = {
                                _id: i + ada[i].memId+ Math.floor(Math.random() * 100000) + 1,
                                businessName: ada[i].bussinessName,
                                email: ada[i].email,
                                phone: ada[i].phone,
                                startDate: "-",
                                endDate: "-",
                                subscribed: ada[i].subscribed,
                                iscancelled: "yes",
                                planName: "No-plan Active",
                            };
                        } else {
                            obj = {
                                _id: i + ada[i].memId+ Math.floor(Math.random() * 100000) + 1,
                                businessName: ada[i].bussinessName,
                                email: ada[i].email,
                                phone: ada[i].phone,
                                startDate: new Date(ads[i].subscriptionType[0].subRenewedOn).toLocaleDateString().replace("/", "-").replace("/", "-"),
                                endDate: new Date(ads[i].subscriptionType[0].subEndDate).toLocaleDateString().replace("/", "-").replace("/", "-"),
                                subscribed: ada[i].subscribed,
                                iscancelled: ada[i].subscriptionType[j].isCancelRequested,
                                planName: ada[i].subscriptionType[j].subType,
                            };
                        }
                        arr.push(obj);
                    } else {
                        obj = {
                            _id: i + ada[i].memId+ Math.floor(Math.random() * 100000) + 1,
                            businessName: ada[i].bussinessName,
                            email: ada[i].email,
                            phone: ada[i].phone,
                            startDate: "-",
                            endDate: "-",
                            subscribed: ada[i].subscribed,
                            iscancelled: "yes",
                            planName: "No-plan Active",
                        };
                        arr.push(obj);
                    }
                }
                if (ads[i].subscriptionType.length == 0) {
                    obj = {
                        _id: i + ada[i].memId+ Math.floor(Math.random() * 100000) + 1,
                        businessName: ada[i].bussinessName,
                        email: ada[i].email,
                        phone: ada[i].phone,
                        startDate: "-",
                        endDate: "-",
                        subscribed: false,
                        iscancelled: "yes",
                        planName: "No-plan Active",
                    };
                    arr.push(obj);
                }

                console.log(arr);
                totalRevenue.push(ada[i].subsPurchased);
                $w("#subdata").data = arr;
                console.log("Revenue:", totalRevenue);
                $w("#subdata").hide()
            }
        }

        //REduce function is design for numbers operations
        let totalEarned = totalRevenue.reduce(
            (accumulator, currentValue) => Number(accumulator) + Number(currentValue),
            0
        );
        console.log("Earned:", totalEarned);
        $w("#box47").hide()
        $w("#subAnaliticsGraph").postMessage({ revenue: totalEarned, arr: arr })

        $w("#subAnaliticsGraph").show("puff")
    });
    $w("#subAnaliticsGraph").onMessage((data) => {
        console.log("Data:", data)
        $w("#subAnaliticsGraph").hide("puff")
        $w("#box47").show()
        $w("#subdata").show()
    })
    $w("#cancelledDate").onChange(async (event) => {
        const selectedDate = new Date(event.target.value); // Get the selected date from the date picker
        // Initialize the array to store the data
        let canArr = [];
        if (adsObj.hasNext() === true) {
            while (adsObj.hasNext()) {
                adsObj = await adsObj.next(); // Fetch the next page of results
                ads = ads.concat(adsObj.items); // Add the current page's items to the array
            }
            let ada = ads;
            console.log(ada);
            // Add the last page's items to the array

            for (var i in ads) {
                let obj = {};
                let startDate = "";
                let endDate = "";
                console.log("I it:", ads[i].subscribed);

                for (var j in ads[i].subscriptionType) {
                    if (ads[i].subscribed == undefined) {
                        obj = {
                            _id: i + ada[i].memId+ Math.floor(Math.random() * 100000) + 1,
                            businessName: ada[i].bussinessName,
                            email: ada[i].email,
                            phone: ada[i].phone,
                            startDate: "-",
                            endDate: "-",
                            subscribed: false,
                            iscancelled: "yes",
                            planName: "No-plan Active",
                        };
                        canArr.push(obj);
                    } else {
                        if (ada[i].subscriptionType.length != 0) {
                            obj = {
                                _id: i + ada[i].memId+ Math.floor(Math.random() * 100000) + 1,
                                businessName: ada[i].bussinessName,
                                email: ada[i].email,
                                phone: ada[i].phone,
                                startDate: new Date(ads[i].subscriptionType[0].subRenewedOn).toLocaleDateString().replace("/", "-").replace("/", "-"),
                                endDate: new Date(ads[i].subscriptionType[0].subEndDate).toLocaleDateString().replace("/", "-").replace("/", "-"),
                                subscribed: ada[i].subscribed,
                                iscancelled: ada[i].subscriptionType[j].isCancelRequested,
                                planName: ada[i].subscriptionType[j].subType,
                            };
                        } else {
                            obj = obj = {
                                _id: i + ada[i].memId+ Math.floor(Math.random() * 100000) + 1,
                                businessName: ada[i].bussinessName,
                                email: ada[i].email,
                                phone: ada[i].phone,
                                startDate: "-",
                                endDate: "-",
                                subscribed: ada[i].subscribed,
                                iscancelled: "yes",
                                planName: "No-plan Active",
                            };
                        }
                        canArr.push(obj);
                    }
                }
                if (ads[i].subscriptionType.length == 0) {
                    obj = {
                        _id: i + ada[i].memId+ Math.floor(Math.random() * 100000) + 1,
                        businessName: ada[i].bussinessName,
                        email: ada[i].email,
                        phone: ada[i].phone,
                        startDate: "-",
                        endDate: "-",
                        subscribed: false,
                        iscancelled: "yes",
                        planName: "No-plan Active",
                    };
                    canArr.push(obj);
                }

                console.log(canArr);
                $w("#subdata").data = canArr.slice();

                const repeaterItem = $w("#subdata").forEachItem(
                    ($item, itemData, index) => {
                        if (index === canArr.length - 1) {
                            $item("#section17")
                                .scrollTo()
                                .then(() => {
                                    console.log("Scrolled to the last item");
                                });
                        }
                    }
                );
            }

            console.log("All data fetched:", canArr);

        } else if (ads.length != 0) {
            for (let i in ads) {
                let obj = {};
                console.log("AdA:", ads[i].subscriptionType);
                if (ads[i].subscriptionType.length != 0) {
                    for (var j in ads[i].subscriptionType) {
                        if (ads[i].subscriptionType[j].isCancelRequested === "yes") {
                            console.log(
                                ads[i].subscriptionType[j].isCancelRequested,
                                ads[i].subscribed
                            );
                            if (ads[i].subscribed === undefined) {
                                obj = {
                                    _id: i + ads[i].memId +  Math.floor(Math.random() * 100000) + 1,
                                    businessName: ads[i].bussinessName,
                                    email: ads[i].email,
                                    phone: ads[i].phone,
                                    startDate: "-",
                                    endDate: "-",
                                    subscribed: false,
                                    iscancelled: "yes",
                                    planName: "No-plan Active",
                                };
                            } else {
                                if (ads[i].subscriptionType.length !== 0) {
                                    obj = {
                                        _id: i + ads[i].memId+ Math.floor(Math.random() * 100000) + 1,
                                        businessName: ads[i].bussinessName,
                                        email: ads[i].email,
                                        phone: ads[i].phone,
                                        startDate: new Date(ads[i].subscriptionType[0].subRenewedOn).toLocaleDateString().replace("/", "-").replace("/", "-"),
                                        endDate: new Date(ads[i].subscriptionType[0].subEndDate).toLocaleDateString().replace("/", "-").replace("/", "-"),
                                        subscribed: ads[i].subscribed,
                                        iscancelled: ads[i].subscriptionType[j].isCancelRequested,
                                        planName: ads[i].subscriptionType[j].subType,
                                    };
                                } else {
                                    obj = {
                                        _id: i + ads[i].memId + Math.floor(Math.random() * 100000) + 1,
                                        businessName: ads[i].bussinessName,
                                        email: ads[i].email,
                                        phone: ads[i].phone,
                                        startDate: "-",
                                        endDate: "-",
                                        subscribed: ads[i].subscribed,
                                        iscancelled: "yes",
                                        planName: "No-plan Active",
                                    };
                                }
                                canArr.push(obj);
                            }
                        }
                    }
                } else {
                    // obj = {
                    //   _id: i + ads[i].memId,
                    //   businessName: ads[i].bussinessName,
                    //   email: ads[i].email,
                    //   phone: ads[i].phone,
                    //   startDate: "-",
                    //   endDate: "-",
                    //   subscribed: false,
                    //   iscancelled: "yes",
                    //   planName: "No-plan Active",
                    // };
                    // arr.push(obj);
                }
            }
        }

        // Filter the data based on the selected date and endDate
        // Pass the filtered data to the repeater

        console.log(canArr);
        const filteredData = canArr.filter((item) => {
            console.log("Steps:", item.endDate);
            if (item.endDate !== "-") {
                const endDate = new Date(item.endDate.split('-').reverse().join('-')); // Convert dd/mm/yyyy to Date object
                console.log(endDate)

                return endDate >= selectedDate; // Filter items where endDate is greater than or equal to the selected date
            }
            return false; // Exclude items with no valid endDate
        });

        console.log("Filtered Data:", filteredData);
        $w("#subdata").data = filteredData;
    });
    
    $w('#refresh').onClick(async(event) => {
        $w('#cancelledDate').value = null; // Replace '#dropdown1' with the actual ID of your dropdown
        $w('#fromdate').value = null; // Repeat for other dropdowns as needed
    
        // Reset date pickers
        $w('#filter2').value = null; // Replace '#datePicker1' with the actual ID of your date picker
        $w('#autoRenew').value = null; // Repeat for other date pickers as needed
    
        // Reset text fields
        $w('#filter1').value = ''; // Replace '#textField1' with the actual ID of your text field
       // $w('#textField2').value = ''; 
        arr=await beforeEverything()
        $w("#subdata").data=arr
    })
});