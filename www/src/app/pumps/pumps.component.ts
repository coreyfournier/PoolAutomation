import { Observable, Subscription } from 'rxjs';
import { Component, Input } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Pump, Speed } from './pump';
import { environment } from 'src/environments/environment';
import { EventInfo, PumpChangeEvent } from '../app.events';


@Component({
  standalone: false,
  selector: 'app-pumps',
  templateUrl: './pumps.component.html',
  styleUrls: ['./pumps.component.css']
})

export class PumpsComponent {
  private eventsSubscription!: Subscription;
  @Input() events!: Observable<EventInfo>;
  
  private pumpUrl = environment.apiUrl + "pump/descriptions";
  private pumpChangeUrl = environment.apiUrl + "pump/on?";

  pumps:Pump[] = [];

  constructor(private http: HttpClient) { 

  } 

    ngOnInit(): void {
      this.getPumps().subscribe(p=> this.pumps = p);

      this.eventsSubscription = this.events.subscribe((d) => {

        if(d.dataType == "PumpChangeEvent")
        {
          let foundPump = this.pumps.find(x=> x.id == d.data.id);
          if(foundPump)
          {
            foundPump.speeds.forEach(speed => {
              //Update the active status on all of the speeds
              speed.isActive = speed.name == d.data.currentSpeed;
            });            
          }
        }
      });
    }

    getPumps():Observable<Pump[]>{
      return this.http.get<Pump[]>(this.pumpUrl);
    }

    speedChanged(pump:Pump, control:any):void{
      this.ChangeSpeed(pump, control);
    }
    
    ChangeSpeed(pump:Pump, event:any):Observable<Pump>{
      let index:number = event.target["selectedIndex"];

      const req = this.http.get<Pump>(this.pumpChangeUrl + "id=" + pump.id + "&speed=" + pump.speeds[index].name);

      req.subscribe();
      return req; 
    }
}
