
// Online Complaint Management System

document.addEventListener("DOMContentLoaded", function () {

    console.log("OCMS Website Loaded Successfully!");

    // Smooth scrolling for navigation links
    const links = document.querySelectorAll('nav a[href^="#"]');

    links.forEach(function(link) {
        link.addEventListener("click", function(event) {
            const targetId = this.getAttribute("href");
            const target = document.querySelector(targetId);

            if (target) {
                event.preventDefault();
                target.scrollIntoView({
                    behavior: "smooth"
                });
            }
        });
    });

});