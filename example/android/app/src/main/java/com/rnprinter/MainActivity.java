package com.rnprinter;

import android.hardware.usb.UsbDevice;
import android.os.Bundle;
import android.view.View;

import com.facebook.react.ReactActivity;
import com.pinmi.react.printer.adapter.USBPrinterDevice;

public class MainActivity extends ReactActivity {

  public static final String ACTION_USB_PERMISSION = "com.android.example.USB_PERMISSION";
  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  @Override
  protected String getMainComponentName() {
    return "RNPrinter";
  }

  @Override
  protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
  }
}
