// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction
import wixWindowFrontend from "wix-window-frontend";

$w.onReady(function () {

	$w('#checkform').onClick((event) => {
       wixWindowFrontend.lightbox.close({page:"1"});
})

});

