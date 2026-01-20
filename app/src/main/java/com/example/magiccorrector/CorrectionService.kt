package com.example.magiccorrector

import android.accessibilityservice.AccessibilityService
import android.graphics.PixelFormat
import android.os.Build
import android.os.Bundle
import android.view.Gravity
import android.view.LayoutInflater
import android.view.View
import android.view.WindowManager
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.ImageView

class CorrectionService : AccessibilityService() {

    private var floatingView: View? = null
    private var windowManager: WindowManager? = null
    private var isFloatingViewAttached = false

    override fun onServiceConnected() {
        super.onServiceConnected()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
        createFloatingButton()
    }

    private fun createFloatingButton() {
        if (floatingView != null) return

        floatingView = LayoutInflater.from(this).inflate(R.layout.layout_floating_button, null)
        
        val button = floatingView?.findViewById<ImageView>(R.id.floating_button)
        button?.setOnClickListener {
            performCorrection()
        }
    }

    private fun showFloatingButton() {
         if (!isFloatingViewAttached && floatingView != null && windowManager != null) {
            try {
                val layoutType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                } else {
                    WindowManager.LayoutParams.TYPE_PHONE
                }

                val params = WindowManager.LayoutParams(
                    WindowManager.LayoutParams.WRAP_CONTENT,
                    WindowManager.LayoutParams.WRAP_CONTENT,
                    layoutType,
                    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
                    PixelFormat.TRANSLUCENT
                )
                params.gravity = Gravity.CENTER_VERTICAL or Gravity.END
                params.x = 0
                params.y = 100
                
                windowManager?.addView(floatingView, params)
                isFloatingViewAttached = true
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    private fun hideFloatingButton() {
        if (isFloatingViewAttached && floatingView != null && windowManager != null) {
            try {
                windowManager?.removeView(floatingView)
                isFloatingViewAttached = false
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return

        // Basic detection logic: If we are in WhatsApp, show button.
        // In a production app, we would check for specific Activity names to avoid showing it in settings menus etc.
        if (event.packageName == "com.whatsapp" || event.packageName == "com.whatsapp.w4b") {
             showFloatingButton()
        } else if (event.eventType == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
             // Hide if we switch to another app
             hideFloatingButton()
        }
    }

    private fun performCorrection() {
        val rootNode = rootInActiveWindow ?: return
        
        // Find the focused node (likely the EditText)
        // We look for INPUT focus
        val focusedNode = rootNode.findFocus(AccessibilityNodeInfo.FOCUS_INPUT)
        
        if (focusedNode != null && focusedNode.isEditable) {
            val currentText = focusedNode.text?.toString() ?: ""
            val correctedText = TextCorrector.correctText(currentText)
            
            if (currentText != correctedText) {
                val arguments = Bundle()
                arguments.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, correctedText)
                focusedNode.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, arguments)
            }
        }
    }

    override fun onInterrupt() {
        hideFloatingButton()
    }
    
    override fun onDestroy() {
        super.onDestroy()
        hideFloatingButton()
    }
}
