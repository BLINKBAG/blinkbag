// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction

$w.onReady(function () {
	$w('#scanning').hide()

	$w('#scanNow').onClick((event) => {
        $w('#scanning').show("puff")
   })

});

