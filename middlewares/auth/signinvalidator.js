function validateEmail(email)
{
    return email.match(
        /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
}

module.exports = function signinvalidator(req, res, next)
{
    if(!req.body.email || !validateEmail(req.body.email)){
        return res.status(400).send({ error : "Please enter email address." });
    }

    if(!validateEmail(req.body.email)){
        return res.status(400).send({ error : "Invalid email address." });
    }

    if(!req.body.password){
        return res.status(400).send({ error : "Please enter password." });
    }

    return next();
};