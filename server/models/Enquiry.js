
import mongoose from 'mongoose'

const enquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    budget: {
      type: String,
      default: '',
    },

    message: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ['new', 'contacted', 'completed'],
      default: 'new',
      index: true,
    },
  },
  {
    timestamps: true,
  }
)

const Enquiry = mongoose.model('Enquiry', enquirySchema)

export default Enquiry
