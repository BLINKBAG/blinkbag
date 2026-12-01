// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction
import wixData from "wix-data";
import { lightbox } from "@wix/site-window";
import wixWindowFrontend from "wix-window-frontend";
import wixLocationFrontend from "wix-location-frontend";
$w.onReady(function () {

	$w("#riderbaserepeater").onItemReady(($item, itemData, index)=>{
		    console.log("OnItems:",itemData)
			$item("#reward").text="₤ "+itemData.reward
            $item("#viewmore").onClick((event)=>{
				console.log("Rider Name:",$item("#memberName").text.toLowerCase().replace(/\s+/g, ""))
				wixLocationFrontend.to("/verifyrider/"+$item("#memberName").text.toLowerCase().replace(/\s+/g, ""))
                
			})
			$item("#payrider").onClick((event)=>{
				wixLocationFrontend.to("/gogreen/"+$item("#memberName").text.toLowerCase().replace(/\s+/g, ""))
			})
	})
	let riderdata=[]
	$w('#searchby').onKeyPress(async(event) => {
        if (riderdata.length == 0) {
			riderdata = $w("#riderbaserepeater").data;
		  }
	  
		  console.log(riderdata);
		  if (event.key == "Enter" || event.key.toLocaleLowerCase() == "enter") {
			let fil = $w("#searchby").value.trim();
			if (fil == "") {
			  $w("#riderbaserepeater").data = riderdata;
			} else {
			  // console.log(event,fil)
			  let finded = await wixData
				.query("Rider")
				.eq("phone", fil)
				.or(wixData.query("Rider").eq("riderName", fil.replace(/\s+/g, "").toLowerCase()))
				.find();
			  console.log("FInded:", finded);
			  let arrayfinded = finded.items;
			  let clientRepeater = [];
			  for (var i in arrayfinded) {
				clientRepeater.push({
				  _id: i + "ioioi"+Math.round(Math.random() * 1000),
				  memberName: arrayfinded[i].memberName,
				  _createdDate: arrayfinded[i]._createdDate,
				  reward:arrayfinded[i].reward,
				  phone: arrayfinded[i].phone,
		
				});
			  }
			//   clientRepeater.unshift({_id:"i9ioi"+Math.round(Math.random() * 1000), memberName: "Rider Name",
			// 	  _createdDate: "Join Date",
			// 	  reward:"Reward Earned",
			// 	  phone: "Phone Number",});
			
			  $w("#riderbaserepeater").data = clientRepeater
			}
		  }
	});
   
});

