const mongoose=require("mongoose");
const Schema=mongoose.Schema;
const DEFAULT_LISTING_IMAGE="https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800";

const listingSchema=new Schema({
    title:{
        type:String,
        required:true,
        trim:true,
    },
    description:{
        type:String,
        required:true,
        trim:true,
    },
    image:{
        url:String,
        filename:String, 
        
    },
    price:{
        type:Number,
        required:true,
        min:[0,"Price cannot be negative."],
    },
    location:{
        type:String,
        required:true,
        trim:true,
    },
    country:{
        type:String,
        required:true,
        trim:true,
    },
    reviews:[
        {
            type:Schema.Types.ObjectId,
            ref:"Review",
        },
    ],
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User",
    },
    geometry:{
        type:{
            type:String,
            enum:["Point"],
            required:true,
        },
        coordinates:{
            type:[Number],
            required:true,
        },
    },
});

listingSchema.virtual("imageUrl").get(function () {
    const raw = this.get("image", null, { getters: false });
    if (typeof raw === "string" && raw) {
        return raw;
    }
    if (this.image && typeof this.image.url === "string" && this.image.url) {
        return this.image.url;
    }
    return DEFAULT_LISTING_IMAGE;
});

const Listing=mongoose.model("Listing",listingSchema);
module.exports=Listing; 
